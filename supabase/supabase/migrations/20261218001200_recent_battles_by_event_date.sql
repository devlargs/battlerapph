-- Battles "Most recent" follows the event date (newest first, undated last),
-- not the last edit, so fixing an old battle no longer moves it to the top.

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
  word_ids as materialized (
    select qw.word, array(
      select lw.id from public.lyric_words lw
      where lw.word >= qw.word collate "C" and lw.word < (qw.word || chr(1114111)) collate "C"
    ) as ids
    from q, unnest(q.words) as qw(word)
    where char_length(q.text) >= 3
  ),
  -- A lyric match in a part counts for its main battle.
  verse_hits as (
    select coalesce(hb.part_of, hb.id) as battle_id
    from (
      select x.battle_id
      from word_ids wi
      cross join lateral (
        select blw.battle_id from public.battle_lyric_words blw where blw.word_ids && wi.ids
      ) x
      group by x.battle_id
      having count(*) = (select count(*) from word_ids)
    ) hit
    join public.battles hb on hb.id = hit.battle_id
  ),
  scored as (
    select
      b.id,
      b.name,
      public.web_battle_group_views(b.id) as youtube_views,
      ev.date as event_date,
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
    where b.part_of is null
      and (p_league_id is null or ev.league_id = p_league_id)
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
        case when p_sort = 'recent' then m.event_date end desc nulls last,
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
