-- Bound the work each public search call does (issue #14).
--
-- The search box and the battle search read every lyric line that matched the
-- query (534k lines, most of the database, mostly not in cache), so a short
-- query such as "lo" took seconds of disk reads and a few parallel callers
-- saturated the instance.
--
--   * web_quick_search_lines ranks a capped candidate set (exact words, word
--     prefixes, substrings for 3+ characters) instead of every match, and
--     returns nothing under 2 characters. web_omnisearch uses it.
--   * lyric_words + battle_lyric_words: a compact word index (a dictionary of
--     distinct lyric words and, per battle, the int array of its word ids,
--     about 41 MB on the live data). Battle search matches lyrics through it
--     for queries of 3+ characters and never reads battle_lines.
--   * web_search_lines (full scan and count, no client caller) is no longer
--     executable by anon/authenticated, and its offset is capped at 1,000.

set local statement_timeout = 0;

-- Word index ------------------------------------------------------------------

create table public.lyric_words (
  id integer generated always as identity primary key,
  word text collate "C" not null unique
);

create table public.battle_lyric_words (
  battle_id text primary key references public.battles (id) on delete cascade,
  word_ids integer[] not null
);

create index battle_lyric_words_word_ids_idx on public.battle_lyric_words using gin (word_ids);

-- Derived from battle_lines like battle_lines is from battles.verses: only the
-- verse sync trigger writes these and only definer functions read them.
alter table public.lyric_words enable row level security;
alter table public.battle_lyric_words enable row level security;
revoke all on public.lyric_words from anon, authenticated;
revoke all on public.battle_lyric_words from anon, authenticated;

insert into public.lyric_words (word)
select distinct w
from public.battle_lines bl
cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text))) w
order by 1;

insert into public.battle_lyric_words (battle_id, word_ids)
select bl.battle_id, array_agg(distinct lw.id order by lw.id)
from public.battle_lines bl
cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text))) w
join public.lyric_words lw on lw.word = w
group by bl.battle_id;

analyze public.lyric_words;
analyze public.battle_lyric_words;

create or replace function public.battles_sync_lines()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.verses is not distinct from old.verses then
    return new;
  end if;
  delete from public.battle_lines where battle_id = new.id;
  if new.verses is not null then
    insert into public.battle_lines (battle_id, line_id, uid, timestamp, round_number, speaker, text)
    select distinct on ((v ->> 'id')::int)
      new.id,
      (v ->> 'id')::int,
      v ->> 'uid',
      (v ->> 'timestamp')::double precision,
      (v ->> 'roundNumber')::int,
      coalesce(v ->> 'speaker', ''),
      coalesce(v ->> 'text', '')
    from jsonb_array_elements(new.verses) v
    where v ? 'id';
  end if;

  -- Two statements, so the second sees words another save added meanwhile.
  insert into public.lyric_words (word)
  select distinct w
  from public.battle_lines bl
  cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text))) w
  where bl.battle_id = new.id
  order by 1
  on conflict (word) do nothing;

  delete from public.battle_lyric_words where battle_id = new.id;
  insert into public.battle_lyric_words (battle_id, word_ids)
  select new.id, array_agg(distinct lw.id order by lw.id)
  from public.battle_lines bl
  cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text))) w
  join public.lyric_words lw on lw.word = w
  where bl.battle_id = new.id
  having count(*) > 0;
  return new;
end;
$$;

-- Search functions ------------------------------------------------------------

-- Exact-word full-text query over the words typed: "ang tugma" matches lines
-- with both words.
create or replace function public.web_word_tsquery(query text)
returns tsquery
language sql
immutable
set search_path = ''
as $$
  select case when words is null then null else to_tsquery('simple', words) end
  from (
    select string_agg(m[1], ' & ') as words
    from regexp_matches(lower(coalesce(query, '')), '([[:alnum:]]+)', 'g') as m
  ) s
$$;

create or replace function public.web_quick_search_lines(p_query text, p_limit integer default 8)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select
      trim(coalesce(p_query, '')) as text,
      public.web_like_pattern(p_query) as pattern,
      public.web_word_tsquery(p_query) as wtsq,
      public.web_prefix_tsquery(p_query) as ptsq
  ),
  candidates as (
    (
      select bl.battle_id, bl.line_id
      from public.battle_lines bl, q
      where char_length(q.text) >= 2 and q.wtsq is not null
        and to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text) @@ q.wtsq
      limit 150
    )
    union
    (
      select bl.battle_id, bl.line_id
      from public.battle_lines bl, q
      where char_length(q.text) >= 2 and q.ptsq is not null
        and to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text) @@ q.ptsq
      limit 150
    )
    union
    (
      select bl.battle_id, bl.line_id
      from public.battle_lines bl, q
      where char_length(q.text) >= 3 and bl.text ilike q.pattern
      limit 100
    )
  ),
  ranked as (
    select
      bl.battle_id,
      bl.line_id,
      coalesce(ts_rank(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text), q.ptsq), 0)
        + case when bl.text ilike q.pattern then 1 else 0 end
        + extensions.word_similarity(q.text, bl.text) as rank,
      b.youtube_views
    from candidates c
    join public.battle_lines bl on bl.battle_id = c.battle_id and bl.line_id = c.line_id
    join public.battles b on b.id = c.battle_id
    cross join q
    order by rank desc, b.youtube_views desc, bl.battle_id, bl.line_id
    limit public.web_clamp(p_limit, 1, 20)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', b.id || '_' || coalesce(bl.uid, bl.line_id::text),
    'battleId', b.id,
    'battleName', b.name,
    'battleSlug', b.slug,
    'lineId', bl.line_id,
    'lineUid', bl.uid,
    'speaker', bl.speaker,
    'text', bl.text,
    'roundNumber', bl.round_number,
    'timestamp', bl.timestamp,
    'eventId', b.event_id,
    'leagueId', ev.league_id
  ) order by r.rank desc, r.youtube_views desc, r.battle_id, r.line_id), '[]'::jsonb)
  from ranked r
  join public.battle_lines bl on bl.battle_id = r.battle_id and bl.line_id = r.line_id
  join public.battles b on b.id = r.battle_id
  left join public.events ev on ev.id = b.event_id
$$;

create or replace function public.web_search_battles(
  p_query text default '',
  p_sort text default 'highest_viewed',
  p_league_id text default null,
  p_event_id text default null,
  p_emcee_id text default null,
  p_limit integer default 24,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern,
      array(select m[1] from regexp_matches(lower(coalesce(p_query, '')), '([[:alnum:]]+)', 'g') as m) as words
  ),
  -- Battles whose lyrics have, for every query word, a word starting with it.
  -- Read from the word index, not from the lyric lines; 3+ characters only.
  verse_hits as (
    select blw.battle_id
    from public.battle_lyric_words blw, q
    where char_length(q.text) >= 3
      and cardinality(q.words) > 0
      and not exists (
        select 1
        from unnest(q.words) as qw(word)
        where not blw.word_ids && array(
          select lw.id from public.lyric_words lw where lw.word like qw.word || '%'
        )
      )
  ),
  scored as (
    select
      b.id,
      b.name,
      b.youtube_views,
      b.updated_at,
      case
        when q.text is null then 0
        when b.name ilike q.pattern
          or b.slug ilike q.pattern
          or b.youtube_id = q.text
          or exists (select 1 from unnest(b.hashtags) h where h ilike q.pattern)
          or exists (
            select 1 from public.battle_emcees be join public.emcees e on e.id = be.emcee_id
            where be.battle_id = b.id and e.alias ilike q.pattern
          ) then 3
        when extensions.word_similarity(q.text, b.name) >= 0.5
          or exists (
            select 1 from public.battle_emcees be join public.emcees e on e.id = be.emcee_id
            where be.battle_id = b.id and extensions.word_similarity(q.text, e.alias) >= 0.5
          ) then 2
        when b.id in (select battle_id from verse_hits) then 1
        else -1
      end as score
    from public.battles b
    left join public.events ev on ev.id = b.event_id
    cross join q
    where (p_league_id is null or ev.league_id = p_league_id)
      and (p_event_id is null or b.event_id = p_event_id)
      and (p_emcee_id is null or exists (
        select 1 from public.battle_emcees be where be.battle_id = b.id and be.emcee_id = p_emcee_id
      ))
  ),
  matches as (
    select * from scored where score >= 0
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'recent' then m.updated_at end desc nulls last,
        case when p_sort = 'name_asc' then lower(m.name) end asc,
        m.youtube_views desc,
        m.id
    ) as position
    from matches m
    order by position
    limit public.web_clamp(p_limit, 1, 100)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'hits', coalesce((select jsonb_agg(public.web_battle_hit(page.id) order by page.position) from page), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

create or replace function public.web_omnisearch(p_query text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when nullif(trim(coalesce(p_query, '')), '') is null
      then jsonb_build_object('emcees', '[]'::jsonb, 'battles', '[]'::jsonb, 'events', '[]'::jsonb, 'verses', '[]'::jsonb)
    else jsonb_build_object(
      'emcees', public.web_search_emcees(p_query, 'alias_asc', 4, 0) -> 'hits',
      'battles', public.web_search_battles(p_query, 'highest_viewed', null, null, null, 4, 0) -> 'hits',
      'events', public.web_search_events(p_query, 'date_desc', null, null, 3, 0) -> 'hits',
      'verses', public.web_quick_search_lines(p_query, 8)
    )
  end
$$;

-- Full line search: same body as 20261206001000_slim_battle_lines.sql with the
-- offset capped. It counts every match, so clients cannot call it any more.
create or replace function public.web_search_lines(
  p_query text,
  p_battle_id text default null,
  p_limit integer default 8,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern,
      public.web_prefix_tsquery(p_query) as tsq
  ),
  matches as (
    select
      bl.battle_id,
      bl.line_id,
      coalesce(ts_rank(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text), q.tsq), 0)
        + case when bl.text ilike q.pattern then 1 else 0 end
        + extensions.word_similarity(q.text, bl.text) as rank
    from public.battle_lines bl
    cross join q
    where q.text is not null
      and (p_battle_id is null or bl.battle_id = p_battle_id)
      and ((q.tsq is not null and to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text) @@ q.tsq) or bl.text ilike q.pattern)
  ),
  page as (
    select m.*, row_number() over (order by m.rank desc, b.youtube_views desc, m.battle_id, m.line_id) as position
    from matches m
    join public.battles b on b.id = m.battle_id
    order by position
    limit public.web_clamp(p_limit, 1, 100)
    offset public.web_clamp(p_offset, 0, 1000)
  )
  select jsonb_build_object(
    'hits', coalesce((
      select jsonb_agg(jsonb_build_object(
        '_id', b.id || '_' || coalesce(bl.uid, bl.line_id::text),
        'battleId', b.id,
        'battleName', b.name,
        'battleSlug', b.slug,
        'lineId', bl.line_id,
        'lineUid', bl.uid,
        'speaker', bl.speaker,
        'text', bl.text,
        'roundNumber', bl.round_number,
        'timestamp', bl.timestamp,
        'eventId', b.event_id,
        'leagueId', ev.league_id
      ) order by page.position)
      from page
      join public.battle_lines bl on bl.battle_id = page.battle_id and bl.line_id = page.line_id
      join public.battles b on b.id = page.battle_id
      left join public.events ev on ev.id = b.event_id
    ), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', public.web_clamp(p_offset, 0, 1000)
  )
$$;

revoke execute on function public.web_search_lines(text, text, integer, integer) from public, anon, authenticated;
revoke execute on function public.web_quick_search_lines(text, integer) from public;
grant execute on function public.web_quick_search_lines(text, integer) to anon, authenticated;
