-- The event page's "Previous event" and "Next event" links (issue #45): the
-- same league's events around one event. Ordered by Philippine day, then name,
-- because day 1 and day 2 of an event are often stored on the same date.

create function public.web_event_neighbours(p_event_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with dated as (
    select
      ev.id,
      ev.name,
      ev.slug,
      ev.date,
      ev.league_id,
      (ev.date at time zone 'Asia/Manila')::date as day,
      lower(ev.name) as sort_name
    from public.events ev
    where ev.date is not null
  ),
  this as (
    select * from dated where id = p_event_id
  )
  select jsonb_build_object(
    'previous', (
      select jsonb_build_object('_id', d.id, 'name', d.name, 'slug', d.slug, 'date', d.date)
      from dated d
      join this t on d.league_id is not distinct from t.league_id
      where (d.day, d.sort_name, d.id) < (t.day, t.sort_name, t.id)
      order by d.day desc, d.sort_name desc, d.id desc
      limit 1
    ),
    'next', (
      select jsonb_build_object('_id', d.id, 'name', d.name, 'slug', d.slug, 'date', d.date)
      from dated d
      join this t on d.league_id is not distinct from t.league_id
      where (d.day, d.sort_name, d.id) > (t.day, t.sort_name, t.id)
      order by d.day, d.sort_name, d.id
      limit 1
    )
  )
$$;

revoke all on function public.web_event_neighbours(text) from public;
grant execute on function public.web_event_neighbours(text) to anon, authenticated, service_role;
