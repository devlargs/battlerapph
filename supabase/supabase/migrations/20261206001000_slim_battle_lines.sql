-- Keep battle_lines small enough for the Free plan (issue #13).
--
-- battle_lines plus its indexes was 352 MB of a 417 MB database (cap 500 MB).
-- Two parts of it were dead weight:
--   * battle_lines_uid_idx (45 MB): every uid lookup also filters on
--     battle_id, which the primary key (battle_id, line_id) already narrows to
--     one battle's lines.
--   * the stored "search" tsvector (63 MB of the 166 MB heap): a GIN index on
--     the same expression gives the same @@ matches without storing it per row.
-- Search results and ranking are unchanged; speaker and text are not null, so
-- the expression equals the old coalesce(...) column.
--
-- A dropped column keeps its bytes in the heap until the table is rewritten:
-- run "vacuum full analyze public.battle_lines;" on the hosted project after
-- pushing (vacuum cannot run inside this migration).

drop index if exists public.battle_lines_uid_idx;

create index battle_lines_search_expr_idx on public.battle_lines
  using gin (to_tsvector('simple'::regconfig, speaker || ' ' || text));

-- Same bodies as 20261202000300_web_functions.sql, matching on the indexed
-- expression. Both stay security definer (20261206000900_bounded_lyric_reads).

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
      public.web_prefix_tsquery(p_query) as tsq
  ),
  verse_hits as (
    select distinct bl.battle_id
    from public.battle_lines bl, q
    where q.tsq is not null and to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text) @@ q.tsq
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
    offset greatest(coalesce(p_offset, 0), 0)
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
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

drop index if exists public.battle_lines_search_idx;
alter table public.battle_lines drop column search;
