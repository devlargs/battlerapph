-- The emcee page links an accolade to the tournament that gave it. The label's
-- exact text says which one it is. web_emcee_detail runs as the visitor, so
-- visitors may run the label function; it only formats the name it is given.
grant execute on function public.tournament_accolades(text) to anon, authenticated;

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
    'accoladeTournaments', coalesce((
      select jsonb_agg(
        jsonb_build_object('accolade', a.label, '_id', t.id, 'slug', t.slug)
        order by array_position(e.accolades, a.label)
      )
      from public.tournaments t
      cross join lateral unnest(public.tournament_accolades(t.name)) as a(label)
      where a.label = any (e.accolades)
    ), '[]'::jsonb),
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
