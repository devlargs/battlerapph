-- The website's battle year pages (/battles?year=2019): which years have
-- battles, and every battle of one year with its event. Years follow the
-- event's date in Philippine time, the way the site shows event dates.

create or replace function public.web_battle_years()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('year', y.year, 'battles', y.battles, 'updatedAt', y.updated_at)
    order by y.year desc
  ), '[]'::jsonb)
  from (
    select
      extract(year from ev.date at time zone 'Asia/Manila')::integer as year,
      count(*) as battles,
      max(greatest(b.updated_at, ev.updated_at)) as updated_at
    from public.battles b
    join public.events ev on ev.id = b.event_id
    where b.part_of is null and ev.date is not null
    group by 1
  ) y
$$;

create or replace function public.web_year_battles(p_year integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      '_id', b.id,
      'name', b.name,
      'slug', b.slug,
      'type', b.type,
      'youtubeViews', public.web_battle_group_views(b.id),
      'eventId', ev.id,
      'eventName', ev.name,
      'eventSlug', ev.slug,
      'eventDate', ev.date
    )
    order by ev.date desc, ev.id, public.web_battle_group_views(b.id) desc, b.id
  ), '[]'::jsonb)
  from public.battles b
  join public.events ev on ev.id = b.event_id
  where b.part_of is null
    and p_year between 1900 and 9998
    and ev.date >= make_timestamptz(p_year, 1, 1, 0, 0, 0, 'Asia/Manila')
    and ev.date < make_timestamptz(p_year + 1, 1, 1, 0, 0, 0, 'Asia/Manila')
$$;

revoke all on function public.web_battle_years() from public;
revoke all on function public.web_year_battles(integer) from public;
grant execute on function public.web_battle_years() to anon, authenticated, service_role;
grant execute on function public.web_year_battles(integer) to anon, authenticated, service_role;
