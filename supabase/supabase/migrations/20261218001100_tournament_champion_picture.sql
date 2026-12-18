-- The website shows the champion's picture, so the champion and the bracket's
-- emcees carry each emcee's image.

create or replace function public.web_tournament_champion(p_tournament_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select case when m.winner_side is null then null else (
    select coalesce(jsonb_agg(jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug, 'image', public.web_image(e.image, e.image_source)) order by s.ord), '[]'::jsonb)
    from unnest(public.tournament_side_emcees(p_tournament_id, m.round, 1, m.winner_side)) with ordinality s(id, ord)
    join public.emcees e on e.id = s.id
  ) end
  from public.tournament_matches m
  where m.tournament_id = p_tournament_id and m.position = 1
  order by m.round desc
  limit 1
$$;

create or replace function public.web_tournament_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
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
      select jsonb_agg(jsonb_build_object('_id', em.id, 'alias', em.alias, 'slug', em.slug, 'image', public.web_image(em.image, em.image_source)) order by lower(em.alias))
      from public.tournament_entrants e
      join public.emcees em on em.id = e.emcee_id
      where e.tournament_id = t.id
    ), '[]'::jsonb),
    'battles', coalesce((
      select jsonb_agg(jsonb_build_object('_id', b.id, 'name', b.name, 'slug', b.slug) order by b.name)
      from public.tournament_matches m
      join public.battles b on b.id = m.battle_id
      where m.tournament_id = t.id
    ), '[]'::jsonb)
  )
  from (
    select * from public.tournaments
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'tournaments' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) t
  left join public.leagues l on l.id = t.league_id
  cross join lateral public.web_tournament_dates(t.id) d
$$;
