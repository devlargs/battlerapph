-- An optional note about an event, such as why its date is approximate. The
-- event page shows it with the event's facts, so web_event_detail returns it;
-- the rest of that function is unchanged from 20261206000400.

alter table public.events add column note text
  constraint events_note_check check (note ~ '\S' and char_length(note) <= 500);

comment on column public.events.note is
  'Plain text shown on the event page; null when there is none.';

create or replace function public.web_event_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', ev.id,
    'name', ev.name,
    'slug', ev.slug,
    'date', ev.date,
    'note', ev.note,
    'image', public.web_image(ev.image, ev.image_source),
    'imageSource', public.web_image(ev.image, ev.image_source),
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
  )
  from (
    select * from public.events
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'events' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
$$;
