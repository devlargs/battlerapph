-- The website's event year pages (/events?year=2019): which years have events,
-- and an optional year on the event search. Years follow the event's date in
-- Philippine time, the way the site shows event dates.

-- Recreated rather than replaced: a second overload would make the existing
-- calls without a year ambiguous.
drop function public.web_search_events(text, text, text, text, integer, integer);

create function public.web_search_events(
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
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'date_asc' then m.date end asc nulls last,
        case when p_sort = 'name_asc' then lower(m.name) end asc,
        case when p_sort = 'name_desc' then lower(m.name) end desc,
        m.date desc nulls last,
        m.id
    ) as position
    from matches m
    order by position
    limit public.web_clamp(p_limit, 1, 500)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'hits', coalesce((select jsonb_agg(public.web_event_hit(page.id) order by page.position) from page), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 500),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

create function public.web_event_years()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('year', y.year, 'events', y.events, 'updatedAt', y.updated_at)
    order by y.year desc
  ), '[]'::jsonb)
  from (
    select
      extract(year from ev.date at time zone 'Asia/Manila')::integer as year,
      count(*) as events,
      max(ev.updated_at) as updated_at
    from public.events ev
    where ev.date is not null
    group by 1
  ) y
$$;

revoke all on function public.web_search_events(text, text, text, text, integer, integer, integer) from public;
revoke all on function public.web_event_years() from public;
grant execute on function public.web_search_events(text, text, text, text, integer, integer, integer) to anon, authenticated, service_role;
grant execute on function public.web_event_years() to anon, authenticated, service_role;
