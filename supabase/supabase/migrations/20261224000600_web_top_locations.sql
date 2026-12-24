-- Home page "Where it went down": the venues that held the most events.

create function public.web_top_locations(p_limit integer default 8, p_min_events integer default 2)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'locations', coalesce((
      select jsonb_agg(
        public.web_location_json(ranked.loc) || jsonb_build_object('eventCount', ranked.event_count)
        order by ranked.event_count desc, lower((ranked.loc).name)
      )
      from (
        select loc, counts.event_count
        from public.locations loc
        join (
          select location_id, count(*)::integer as event_count
          from public.events
          where location_id is not null
          group by location_id
        ) counts on counts.location_id = loc.id
        where counts.event_count >= greatest(coalesce(p_min_events, 1), 1)
        order by counts.event_count desc, lower(loc.name)
        limit public.web_clamp(p_limit, 1, 100)
      ) ranked
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.locations)
  )
$$;

revoke all on function public.web_top_locations(integer, integer) from public;
grant execute on function public.web_top_locations(integer, integer) to anon, authenticated, service_role;
