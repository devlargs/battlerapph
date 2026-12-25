-- List rows carry the slugs of the emcees, event and venue they link to, and
-- the venue's name (issue #53). Only adds fields.

create or replace function public.web_battle_hit(p_battle_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', b.id,
    'name', b.name,
    'slug', b.slug,
    'type', b.type,
    'promo', b.promo,
    'youtubeId', b.youtube_id,
    'youtubeViews', public.web_battle_group_views(coalesce(b.part_of, b.id)),
    'eventId', b.event_id,
    'eventName', ev.name,
    'eventSlug', ev.slug,
    'leagueId', ev.league_id,
    'leagueName', l.name,
    'leagueSlug', l.slug,
    'emceeIds', coalesce(p.ids, '[]'::jsonb),
    'emceeSlugs', coalesce(p.slugs, '[]'::jsonb),
    'emceeAliases', coalesce(p.aliases, '[]'::jsonb),
    'emceeImageSources', coalesce(p.images, '[]'::jsonb),
    'updatedAt', b.updated_at
  )
  from public.battles b
  left join public.events ev on ev.id = b.event_id
  left join public.leagues l on l.id = ev.league_id
  left join lateral (
    select
      jsonb_agg(e.id order by be.position) as ids,
      jsonb_agg(e.slug order by be.position) as slugs,
      jsonb_agg(e.alias order by be.position) as aliases,
      jsonb_agg(public.web_image(e.image, e.image_source) order by be.position) as images
    from public.battle_emcees be
    join public.emcees e on e.id = be.emcee_id
    where be.battle_id = b.id
  ) p on true
  where b.id = p_battle_id
$$;

create or replace function public.web_event_hit(p_event_id text)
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
    'leagueId', ev.league_id,
    'leagueName', l.name,
    'leagueSlug', l.slug,
    'locationId', ev.location_id,
    'locationSlug', loc.slug,
    'locationName', loc.name,
    'imageSource', public.web_image(ev.image, ev.image_source),
    'updatedAt', ev.updated_at
  )
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
  where ev.id = p_event_id
$$;
