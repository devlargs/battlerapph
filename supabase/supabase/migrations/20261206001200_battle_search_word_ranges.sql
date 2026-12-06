-- Battle search: use the word index's btree and GIN indexes (issue #14).
--
-- 20261206001100_faster_site_search matched each query word with
-- "word like qw.word || '%'". The pattern is not a constant, so the planner
-- could not turn it into a range scan and walked the whole dictionary once per
-- battle: queries of 3+ characters still hit the anon timeout on live. This
-- version reads each query word's ids once with an explicit range, then finds
-- the battles with one GIN lookup per word.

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
  -- Ids of the dictionary words each query word starts, read once per word
  -- with an explicit range so the C-collated btree index is used.
  word_ids as materialized (
    select qw.word, array(
      select lw.id from public.lyric_words lw
      where lw.word >= qw.word collate "C" and lw.word < (qw.word || chr(1114111)) collate "C"
    ) as ids
    from q, unnest(q.words) as qw(word)
    where char_length(q.text) >= 3
  ),
  -- Battles whose lyrics have, for every query word, a word starting with it:
  -- one GIN lookup per query word on the word index, never the lyric lines.
  verse_hits as (
    select x.battle_id
    from word_ids wi
    cross join lateral (
      select blw.battle_id from public.battle_lyric_words blw where blw.word_ids && wi.ids
    ) x
    group by x.battle_id
    having count(*) = (select count(*) from word_ids)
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
