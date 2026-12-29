-- A founder linked to an emcee shows the emcee's name and links where their own
-- are empty. YouTube and Spotify have no founder column, so they are always the
-- emcee's.

create or replace function public.web_league_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with league as (
    select * from public.leagues
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'leagues' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ),
  league_events as (
    select ev.id, ev.name, ev.date
    from public.events ev
    join league on league.id = ev.league_id
  ),
  parts as (
    select coalesce(b.part_of, b.id) as main_id, sum(b.youtube_views) as views
    from public.battles b
    join league_events le on le.id = b.event_id
    group by 1
  ),
  league_battles as (
    select b.id, b.name, coalesce(parts.views, 0) as views
    from public.battles b
    join league_events le on le.id = b.event_id
    left join parts on parts.main_id = b.id
    where b.part_of is null
  )
  select jsonb_build_object(
    '_id', l.id,
    'name', l.name,
    'slug', l.slug,
    'about', nullif(trim(l.about), ''),
    'image', public.web_image(l.image, l.image_source),
    'website', nullif(trim(l.website), ''),
    'facebook', nullif(trim(l.facebook), ''),
    'instagram', nullif(trim(l.instagram), ''),
    'twitter', nullif(trim(l.twitter), ''),
    'founders', coalesce((
      select jsonb_agg(f.alias order by lf.position)
      from public.league_founders lf
      join public.founders f on f.id = lf.founder_id
      where lf.league_id = l.id
    ), '[]'::jsonb),
    'founderProfiles', coalesce((
      select jsonb_agg(jsonb_build_object(
        '_id', f.id,
        'alias', f.alias,
        'firstName', coalesce(nullif(trim(f.first_name), ''), nullif(trim(e.first_name), '')),
        'lastName', coalesce(nullif(trim(f.last_name), ''), nullif(trim(e.last_name), '')),
        'image', coalesce(e.face_image, public.web_image(e.image, e.image_source), public.web_image(f.image, f.image_source)),
        'website', nullif(trim(f.website), ''),
        'facebook', coalesce(nullif(trim(f.facebook), ''), nullif(trim(e.facebook), '')),
        'instagram', coalesce(nullif(trim(f.instagram), ''), nullif(trim(e.instagram), '')),
        'twitter', coalesce(nullif(trim(f.twitter), ''), nullif(trim(e.twitter), '')),
        'youtube', nullif(trim(e.youtube), ''),
        'spotify', nullif(trim(e.spotify), ''),
        'emcee', case when e.id is null then null else jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug) end
      ) order by lf.position)
      from public.league_founders lf
      join public.founders f on f.id = lf.founder_id
      left join public.emcees e on e.id = f.emcee_id
      where lf.league_id = l.id
    ), '[]'::jsonb),
    'eventCount', (select count(*) from league_events),
    'battleCount', (select count(*) from league_battles),
    'emceeCount', (
      select count(distinct be.emcee_id)
      from public.battle_emcees be
      join league_battles lb on lb.id = be.battle_id
    ),
    'topBattles', coalesce((
      select jsonb_agg(public.web_battle_hit(top.id) order by top.views desc, lower(top.name), top.id)
      from (
        select * from league_battles order by views desc, lower(name), id limit 6
      ) top
    ), '[]'::jsonb),
    'latestEvents', coalesce((
      select jsonb_agg(public.web_event_hit(latest.id) order by latest.date desc nulls last, lower(latest.name), latest.id)
      from (
        select * from league_events order by date desc nulls last, lower(name), id limit 6
      ) latest
    ), '[]'::jsonb)
  )
  from league l
$$;
