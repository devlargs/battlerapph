-- web_event_years can count one league's events, so the year links on
-- /events?league=<id> list only the years that league held events.

-- Recreated rather than replaced: a second overload would make the existing
-- calls without a league ambiguous.
drop function public.web_event_years();

create function public.web_event_years(p_league_id text default null)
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
      and (p_league_id is null or ev.league_id = p_league_id)
    group by 1
  ) y
$$;

revoke all on function public.web_event_years(text) from public;
grant execute on function public.web_event_years(text) to anon, authenticated, service_role;
