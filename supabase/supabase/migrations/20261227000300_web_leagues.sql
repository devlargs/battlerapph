-- The website's leagues list: every league with its counts and the years of
-- its first and last event. Counted as in web_league_detail: a battle in parts
-- counts once, an emcee counts once.

create function public.web_leagues()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with held as (
    select
      ev.league_id,
      count(*)::integer as event_count,
      extract(year from min(ev.date) at time zone 'Asia/Manila')::integer as first_year,
      extract(year from max(ev.date) at time zone 'Asia/Manila')::integer as last_year
    from public.events ev
    where ev.league_id is not null
    group by ev.league_id
  ),
  fought as (
    select
      ev.league_id,
      count(distinct b.id)::integer as battle_count,
      count(distinct be.emcee_id)::integer as emcee_count
    from public.battles b
    join public.events ev on ev.id = b.event_id
    left join public.battle_emcees be on be.battle_id = b.id
    where b.part_of is null and ev.league_id is not null
    group by ev.league_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', l.id,
    'name', l.name,
    'slug', l.slug,
    'about', nullif(trim(l.about), ''),
    'image', public.web_image(l.image, l.image_source),
    'eventCount', coalesce(held.event_count, 0),
    'battleCount', coalesce(fought.battle_count, 0),
    'emceeCount', coalesce(fought.emcee_count, 0),
    'firstEventYear', held.first_year,
    'lastEventYear', held.last_year
  ) order by coalesce(held.event_count, 0) desc, lower(l.name), l.id), '[]'::jsonb)
  from public.leagues l
  left join held on held.league_id = l.id
  left join fought on fought.league_id = l.id
$$;

revoke all on function public.web_leagues() from public;
grant execute on function public.web_leagues() to anon, authenticated, service_role;
