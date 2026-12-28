-- web_search_events can list the most viewed events first (/events?sort=views_desc)
-- and every hit carries totalViews: the YouTube views of the event's main
-- battles and their parts, the battles web_event_battles lists, so a card and
-- the event page show the same number. The signature does not change.

create or replace function public.web_search_events(
  p_query text default '',
  p_sort text default 'date_desc',
  p_league_id text default null,
  p_location_id text default null,
  p_limit integer default 24,
  p_offset integer default 0,
  p_year integer default null
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern
  ),
  scored as (
    select
      ev.id,
      ev.name,
      ev.date,
      case
        when q.text is null then 0
        when ev.name ilike q.pattern or ev.slug ilike q.pattern then 2
        when extensions.word_similarity(q.text, ev.name) >= 0.5 then 1
        else -1
      end as score
    from public.events ev
    cross join q
    where (p_league_id is null or ev.league_id = p_league_id)
      and (p_location_id is null or ev.location_id = p_location_id)
      and (p_year is null or extract(year from ev.date at time zone 'Asia/Manila') = p_year)
  ),
  matches as (
    select * from scored where score >= 0
  ),
  views as (
    select main.event_id, sum(g.youtube_views)::bigint as total
    from public.battles main
    join public.battles g on g.id = main.id or g.part_of = main.id
    where p_sort = 'views_desc'
      and main.part_of is null
      and main.event_id in (select id from matches)
    group by main.event_id
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'views_desc' then coalesce(v.total, 0) end desc,
        case when p_sort = 'date_asc' then m.date end asc nulls last,
        case when p_sort = 'name_asc' then lower(m.name) end asc,
        case when p_sort = 'name_desc' then lower(m.name) end desc,
        m.date desc nulls last,
        m.id
    ) as position
    from matches m
    left join views v on v.event_id = m.id
    order by position
    limit public.web_clamp(p_limit, 1, 500)
    offset greatest(coalesce(p_offset, 0), 0)
  ),
  page_views as (
    select main.event_id, coalesce(sum(g.youtube_views), 0)::bigint as total
    from public.battles main
    join public.battles g on g.id = main.id or g.part_of = main.id
    where main.part_of is null
      and main.event_id in (select id from page)
    group by main.event_id
  )
  select jsonb_build_object(
    'hits', coalesce((
      select jsonb_agg(
        public.web_event_hit(page.id) || jsonb_build_object('totalViews', coalesce(pv.total, 0))
        order by page.position
      )
      from page
      left join page_views pv on pv.event_id = page.id
    ), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 500),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;
