-- The website's venue page (issue #47): a Google Maps link beside the map
-- embed, how many battles a venue held and who battled there most, and the
-- performers of its latest events for search engines.

alter table public.locations add column google_maps_url text;

comment on column public.locations.google_embed_url is
  'Google Maps embed address (https://www.google.com/maps/embed?...). Share links go in google_maps_url.';
comment on column public.locations.google_maps_url is
  'Google Maps link to open. Null: clients derive one from google_embed_url.';

-- A pasted iframe snippet keeps only its address.
update public.locations
set google_embed_url = substring(google_embed_url from 'src="([^"]+)"')
where google_embed_url ~* '^\s*<iframe[^>]*\ssrc="[^"]+"';

-- A share link cannot be framed.
update public.locations
set google_maps_url = google_embed_url, google_embed_url = null
where google_embed_url ~ '^https://(maps\.app\.goo\.gl|goo\.gl/maps)/';

-- The place that share link opens.
update public.locations
set google_embed_url = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3862.0!2d121.0739279!3d14.6335923!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b7006db9b0db%3A0xbdd952c642e4450c!2sTakeover%20Lounge%20Bar!5e0!3m2!1sen!2sph!4v1756800000000!5m2!1sen!2sph'
where google_maps_url = 'https://maps.app.goo.gl/Ra1yJdQhCjGEGpVa8' and google_embed_url is null;

create or replace function public.web_location_json(loc public.locations)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', loc.id,
    'name', loc.name,
    'slug', loc.slug,
    'province', loc.province,
    'region', loc.region,
    'address', loc.address,
    'imageSource', public.web_image(loc.image, loc.image_source),
    'cardImage', loc.card_image,
    'googleEmbedUrl', loc.google_embed_url,
    'googleMapsUrl', loc.google_maps_url
  )
$$;

-- A battle in parts counts once, as on league pages.
create function public.web_location_stats(p_location_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with held as (
    select b.id
    from public.battles b
    join public.events ev on ev.id = b.event_id
    where ev.location_id = p_location_id and b.part_of is null
  )
  select jsonb_build_object(
    'battleCount', (select count(*) from held),
    'topEmcees', coalesce((
      select jsonb_agg(jsonb_build_object(
        '_id', top.id,
        'alias', top.alias,
        'slug', top.slug,
        'battleCount', top.battle_count
      ) order by top.battle_count desc, lower(top.alias), top.id)
      from (
        select e.id, e.alias, e.slug, count(distinct held.id)::integer as battle_count
        from held
        join public.battle_emcees be on be.battle_id = held.id
        join public.emcees e on e.id = be.emcee_id
        group by e.id
        order by battle_count desc, lower(e.alias), e.id
        limit 3
      ) top
    ), '[]'::jsonb)
  )
$$;

create function public.web_location_lineups(p_location_id text, p_limit integer default 20)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(lineup.event_id, lineup.emcees), '{}'::jsonb)
  from (
    select performer.event_id, jsonb_agg(jsonb_build_object(
      '_id', performer.id,
      'alias', performer.alias,
      'slug', performer.slug
    ) order by lower(performer.alias), performer.id) as emcees
    from (
      select distinct latest.id as event_id, e.id, e.alias, e.slug
      from (
        select ev.id
        from public.events ev
        where ev.location_id = p_location_id
        order by ev.date desc nulls last, ev.id
        limit public.web_clamp(p_limit, 1, 20)
      ) latest
      join public.battles b on b.event_id = latest.id
      join public.battle_emcees be on be.battle_id = b.id
      join public.emcees e on e.id = be.emcee_id
    ) performer
    group by performer.event_id
  ) lineup
$$;

revoke all on function public.web_location_stats(text) from public;
revoke all on function public.web_location_lineups(text, integer) from public;
grant execute on function public.web_location_stats(text) to anon, authenticated, service_role;
grant execute on function public.web_location_lineups(text, integer) to anon, authenticated, service_role;
