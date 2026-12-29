-- "Most recent" on /battles lists only battles with a video
-- (recent-battles-with-video-only). Other sorts keep battles without one.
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
  with typed as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_search_subject(p_query) as subject
  ),
  q as (
    select
      typed.text,
      typed.subject,
      public.web_like_pattern(typed.text) as pattern,
      public.web_like_pattern(typed.subject) as subject_pattern,
      array(
        select word
        from unnest(public.web_search_words(regexp_replace(typed.subject, '\s+v\s+', ' ', 'gi'))) word
        where word not in ('vs', 'versus')
      ) as words,
      array(
        select trim(side)
        from regexp_split_to_table(typed.subject, '\s+(?:vs?\.?|versus)\s+', 'i') side
        where trim(side) <> ''
      ) as sides
    from typed
  ),
  emcee_words as materialized (
    select e.id, e.alias, public.web_search_words(e.alias) as words
    from public.emcees e
    where exists (select 1 from q where q.text is not null)
  ),
  lineups as materialized (
    select
      be.battle_id,
      array_agg(ew.alias) as aliases,
      string_agg(array_to_string(ew.words, ' '), ' ') as words,
      count(*) > 1 and bool_and(cardinality(ew.words) > 0 and ew.words <@ q.words) as is_named
    from public.battle_emcees be
    join emcee_words ew on ew.id = be.emcee_id
    cross join q
    group by be.battle_id
  ),
  candidates as (
    select
      b.id,
      b.name,
      b.slug,
      b.youtube_id,
      b.hashtags,
      case when ev.is_complete then ev.date end as event_date,
      lineup.aliases,
      string_to_array(lineup.words, ' ') as words,
      coalesce(lineup.is_named, false) as is_named
    from public.battles b
    left join public.events ev on ev.id = b.event_id
    left join lineups lineup on lineup.battle_id = b.id
    where b.part_of is null
      and (p_league_id is null or ev.league_id = p_league_id)
      and (p_event_id is null or b.event_id = p_event_id)
      and (p_emcee_id is null or exists (
        select 1 from public.battle_emcees be where be.battle_id = b.id and be.emcee_id = p_emcee_id
      ))
      and (p_sort is distinct from 'recent' or b.youtube_id is not null)
  ),
  scored as (
    select
      c.id,
      c.name,
      c.event_date,
      case
        when q.text is null then 0
        when c.is_named
          then 100 + cardinality(c.words) + case when c.name ilike q.subject_pattern then 0.5 else 0 end
        when cardinality(q.words) > 1
          and q.words <@ (public.web_search_words(c.name) || coalesce(c.words, '{}'))
          then 5
        when cardinality(q.sides) > 1
          and not exists (
            select 1 from unnest(q.sides) side
            where extensions.word_similarity(side, c.name) < 0.5
              and not exists (select 1 from unnest(c.aliases) a where extensions.word_similarity(side, a) >= 0.5)
          ) then 4
        when c.name ilike any (array[q.pattern, q.subject_pattern])
          or c.slug ilike any (array[q.pattern, q.subject_pattern])
          or c.youtube_id = q.text
          or exists (select 1 from unnest(c.hashtags) h where h ilike any (array[q.pattern, q.subject_pattern]))
          or exists (select 1 from unnest(c.aliases) a where a ilike any (array[q.pattern, q.subject_pattern]))
          then 3
        when extensions.word_similarity(q.subject, c.name) >= 0.5
          or exists (select 1 from unnest(c.aliases) a where extensions.word_similarity(q.subject, a) >= 0.5)
          then 2
        else -1
      end as score
    from candidates c
    cross join q
  ),
  matches as (
    select s.*, public.web_battle_group_views(s.id) as youtube_views
    from scored s
    where s.score >= 0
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
