-- The emcee page's structured data (issue #43): the latest events an emcee
-- battled at, with the venue's address. Only events with a date and a venue,
-- because search engines need both to read an event.

create function public.web_emcee_latest_events(p_emcee_id text, p_limit integer default 5)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', ev.id,
    'name', ev.name,
    'slug', ev.slug,
    'date', ev.date,
    'imageSource', public.web_image(ev.image, ev.image_source),
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'venue', jsonb_build_object(
      '_id', loc.id,
      'name', loc.name,
      'slug', loc.slug,
      'address', nullif(trim(loc.address), ''),
      'province', nullif(trim(loc.province), ''),
      'region', nullif(trim(loc.region), '')
    )
  ) order by ev.date desc, ev.id), '[]'::jsonb)
  from (
    select e.*
    from public.events e
    where e.date is not null
      and e.location_id is not null
      and exists (
        select 1
        from public.battles b
        join public.battle_emcees be on be.battle_id = b.id
        where b.event_id = e.id and be.emcee_id = p_emcee_id
      )
    order by e.date desc, e.id
    limit public.web_clamp(p_limit, 1, 20)
  ) ev
  join public.locations loc on loc.id = ev.location_id
  left join public.leagues l on l.id = ev.league_id
$$;

revoke all on function public.web_emcee_latest_events(text, integer) from public;
grant execute on function public.web_emcee_latest_events(text, integer) to anon, authenticated, service_role;
