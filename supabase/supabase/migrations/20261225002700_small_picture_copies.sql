-- Small copies of emcee pictures and event posters (issue #59), as venues have:
-- a square face for boxes of 80 px or less and a card copy for lists.

alter table public.emcees
  add column face_image text,
  add column card_image text;
alter table public.events add column card_image text;

comment on column public.emcees.face_image is
  'Public URL of a small square webp copy of the picture, for faces. Null: use the picture itself.';
comment on column public.emcees.card_image is
  'Public URL of a small webp copy of the picture, for cards. Null: use the picture itself.';
comment on column public.events.card_image is
  'Public URL of a small webp copy of the picture, for cards. Null: use the picture itself.';

create function public.clear_stale_face_image()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.web_image(new.image, new.image_source) is distinct from public.web_image(old.image, old.image_source)
    and new.face_image is not distinct from old.face_image
  then
    new.face_image := null;
  end if;
  return new;
end
$$;

create trigger clear_stale_card_image
  before update on public.emcees
  for each row execute function public.clear_stale_card_image();
create trigger clear_stale_face_image
  before update on public.emcees
  for each row execute function public.clear_stale_face_image();
create trigger clear_stale_card_image
  before update on public.events
  for each row execute function public.clear_stale_card_image();

-- Filling in copies is not an edit: the sitemap and lists read updated_at.
-- Runs after the audit trigger because triggers fire in name order.
create function public.keep_updated_at_on_picture_copies()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  ignored constant text[] := array['card_image', 'face_image', 'updated_at', 'updated_by'];
begin
  if to_jsonb(new) - ignored = to_jsonb(old) - ignored
    and (to_jsonb(new) -> 'card_image' is distinct from to_jsonb(old) -> 'card_image'
      or to_jsonb(new) -> 'face_image' is distinct from to_jsonb(old) -> 'face_image')
  then
    new.updated_at := old.updated_at;
    new.updated_by := old.updated_by;
  end if;
  return new;
end
$$;

create trigger emcees_copies_keep_date
  before update on public.emcees
  for each row execute function public.keep_updated_at_on_picture_copies();
create trigger events_copies_keep_date
  before update on public.events
  for each row execute function public.keep_updated_at_on_picture_copies();

CREATE OR REPLACE FUNCTION public.web_battle_hit(p_battle_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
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
    'emceeFaceImages', coalesce(p.faces, '[]'::jsonb),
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
      jsonb_agg(public.web_image(e.image, e.image_source) order by be.position) as images,
      jsonb_agg(e.face_image order by be.position) as faces
    from public.battle_emcees be
    join public.emcees e on e.id = be.emcee_id
    where be.battle_id = b.id
  ) p on true
  where b.id = p_battle_id
$function$;

CREATE OR REPLACE FUNCTION public.web_emcee_hit(p_emcee_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'firstName', e.first_name,
    'lastName', e.last_name,
    'otherAliases', to_jsonb(e.other_aliases),
    'shortDescription', e.short_description,
    'imageSource', public.web_image(e.image, e.image_source),
    'faceImage', e.face_image,
    'cardImage', e.card_image,
    'socials', jsonb_build_object(
      'facebook', nullif(trim(e.facebook), ''),
      'instagram', nullif(trim(e.instagram), ''),
      'twitter', nullif(trim(e.twitter), ''),
      'youtube', nullif(trim(e.youtube), ''),
      'spotify', nullif(trim(e.spotify), '')
    )
  )
  from public.emcees e
  where e.id = p_emcee_id
$function$;

CREATE OR REPLACE FUNCTION public.web_emcee_ref(p_emcee_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'image', public.web_image(e.image, e.image_source),
    'imageSource', public.web_image(e.image, e.image_source),
    'faceImage', e.face_image
  )
  from public.emcees e
  where e.id = p_emcee_id
$function$;

CREATE OR REPLACE FUNCTION public.web_emcee_detail(p_handle text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'firstName', e.first_name,
    'lastName', e.last_name,
    'image', public.web_image(e.image, e.image_source),
    'imageSource', public.web_image(e.image, e.image_source),
    'cardImage', e.card_image,
    'imageBlurHash', e.image_blur_hash,
    'shortDescription', e.short_description,
    'longDescription', e.long_description,
    'wins', coalesce(rec.wins, 0),
    'losses', coalesce(rec.losses, 0),
    'winRate', coalesce(rec.win_rate, 0),
    'accolades', to_jsonb(e.accolades),
    'otherAliases', to_jsonb(e.other_aliases),
    'twitter', e.twitter,
    'youtube', e.youtube,
    'facebook', e.facebook,
    'spotify', e.spotify,
    'instagram', e.instagram,
    'hometown', e.hometown,
    'updatedAt', e.updated_at,
    'updatedBy', (select jsonb_build_object('username', p.username) from public.public_profiles(array[e.updated_by]) p)
  )
  from (
    select * from public.emcees
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'emcees' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) e
  left join public.emcee_records(array[e.id]) rec on true
$function$;

CREATE OR REPLACE FUNCTION public.web_event_hit(p_event_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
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
    'cardImage', ev.card_image,
    'updatedAt', ev.updated_at
  )
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
  where ev.id = p_event_id
$function$;

CREATE OR REPLACE FUNCTION public.web_tournament_champion(p_tournament_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select case when m.winner_side is null then null else (
    select coalesce(jsonb_agg(jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug, 'image', public.web_image(e.image, e.image_source), 'faceImage', e.face_image) order by s.ord), '[]'::jsonb)
    from unnest(public.tournament_side_emcees(p_tournament_id, m.round, 1, m.winner_side)) with ordinality s(id, ord)
    join public.emcees e on e.id = s.id
  ) end
  from public.tournament_matches m
  where m.tournament_id = p_tournament_id and m.position = 1
  order by m.round desc
  limit 1
$function$;

CREATE OR REPLACE FUNCTION public.web_tournament_runner_up(p_tournament_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select case when m.winner_side is null then null else (
    select jsonb_agg(jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug, 'image', public.web_image(e.image, e.image_source), 'faceImage', e.face_image) order by s.ord)
    from unnest(public.tournament_side_emcees(p_tournament_id, m.round, 1, 3 - m.winner_side)) with ordinality s(id, ord)
    join public.emcees e on e.id = s.id
  ) end
  from public.tournament_matches m
  where m.tournament_id = p_tournament_id and m.position = 1
  order by m.round desc
  limit 1
$function$;

CREATE OR REPLACE FUNCTION public.web_tournament_detail(p_handle text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    '_id', t.id,
    'name', t.name,
    'slug', t.slug,
    'image', public.web_image(t.image, t.image_source),
    'type', t.type,
    'size', t.size,
    'isComplete', t.is_complete,
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'yearCommenced', t.year_commenced,
    'startDate', d.start_date,
    'endDate', d.end_date,
    'updatedAt', t.updated_at,
    'matches', coalesce((
      select jsonb_agg(jsonb_build_object(
        'round', m.round,
        'position', m.position,
        'battleId', m.battle_id,
        'winnerSide', m.winner_side
      ) order by m.round, m.position)
      from public.tournament_matches m where m.tournament_id = t.id
    ), '[]'::jsonb),
    'entrants', coalesce((
      select jsonb_agg(jsonb_build_object(
        'emceeId', e.emcee_id,
        'position', e.position,
        'side', e.side,
        'slot', e.slot
      ) order by e.position, e.side, e.slot)
      from public.tournament_entrants e where e.tournament_id = t.id
    ), '[]'::jsonb),
    'emcees', coalesce((
      select jsonb_agg(jsonb_build_object('_id', em.id, 'alias', em.alias, 'slug', em.slug, 'image', public.web_image(em.image, em.image_source), 'faceImage', em.face_image) order by lower(em.alias))
      from public.tournament_entrants e
      join public.emcees em on em.id = e.emcee_id
      where e.tournament_id = t.id
    ), '[]'::jsonb),
    'battles', coalesce((
      select jsonb_agg(jsonb_build_object('_id', b.id, 'name', b.name, 'slug', b.slug) order by b.name)
      from public.tournament_matches m
      join public.battles b on b.id = m.battle_id
      where m.tournament_id = t.id
    ), '[]'::jsonb),
    'venues', public.web_tournament_venues(t.id)
  ) || public.web_tournament_neighbours(t.id)
  from (
    select * from public.tournaments
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'tournaments' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) t
  left join public.leagues l on l.id = t.league_id
  cross join lateral public.web_tournament_dates(t.id) d
$function$;
