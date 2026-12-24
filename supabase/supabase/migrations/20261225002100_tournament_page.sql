-- The website's tournament page (issue #49) describes the tournament to search
-- engines, which need where it was held, and links to the same league's
-- tournament before and after it.

create or replace function public.web_tournament_venues(p_tournament_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', v.id,
    'name', v.name,
    'slug', v.slug,
    'address', v.address,
    'province', v.province,
    'region', v.region
  ) order by v.first_used, lower(v.name), v.id), '[]'::jsonb)
  from (
    select lo.id, lo.name, lo.slug, lo.address, lo.province, lo.region, min(ev.date) as first_used
    from public.tournament_matches m
    join public.battles b on b.id = m.battle_id
    join public.events ev on ev.id = b.event_id
    join public.locations lo on lo.id = ev.location_id
    where m.tournament_id = p_tournament_id
    group by lo.id
  ) v
$$;

-- Ordered by year commenced (or the year of the last battle), then start date
-- and name. A tournament with neither year has no neighbours.
create or replace function public.web_tournament_neighbours(p_tournament_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with dated as (
    select
      t.id,
      t.name,
      t.slug,
      t.league_id,
      coalesce(t.year_commenced, extract(year from d.end_date at time zone 'Asia/Manila')::int) as year,
      coalesce(d.start_date, 'infinity'::timestamptz) as start_date,
      lower(t.name) as sort_name
    from public.tournaments t
    cross join lateral public.web_tournament_dates(t.id) d
    where t.league_id = (select league_id from public.tournaments where id = p_tournament_id)
  ),
  this as (
    select * from dated where id = p_tournament_id
  )
  select jsonb_build_object(
    'previous', (
      select jsonb_build_object('_id', d.id, 'name', d.name, 'slug', d.slug)
      from dated d, this t
      where (d.year, d.start_date, d.sort_name, d.id) < (t.year, t.start_date, t.sort_name, t.id)
      order by d.year desc, d.start_date desc, d.sort_name desc, d.id desc
      limit 1
    ),
    'next', (
      select jsonb_build_object('_id', d.id, 'name', d.name, 'slug', d.slug)
      from dated d, this t
      where (d.year, d.start_date, d.sort_name, d.id) > (t.year, t.start_date, t.sort_name, t.id)
      order by d.year, d.start_date, d.sort_name, d.id
      limit 1
    )
  )
$$;

grant execute on function public.web_tournament_venues(text) to anon, authenticated, service_role;
grant execute on function public.web_tournament_neighbours(text) to anon, authenticated, service_role;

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
$$;
