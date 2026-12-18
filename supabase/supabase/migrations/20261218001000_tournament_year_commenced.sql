-- Tournaments run all year, so instead of a day they record the year they
-- commenced (optional). The website list and tournament page return it as
-- yearCommenced; the event-derived dates are unchanged.

alter table public.tournaments
  add column if not exists year_commenced smallint
  check (year_commenced between 1990 and 2100);

create or replace function public.web_tournaments(p_league_id text default null, p_year int default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with dated as (
    select t.*, d.start_date, d.end_date,
      extract(year from d.start_date at time zone 'UTC')::int as start_year,
      extract(year from d.end_date at time zone 'UTC')::int as end_year
    from public.tournaments t
    cross join lateral public.web_tournament_dates(t.id) d
  )
  select jsonb_build_object(
    'hits', coalesce((
      select jsonb_agg(jsonb_build_object(
        '_id', t.id,
        'name', t.name,
        'slug', t.slug,
        'image', public.web_image(t.image, t.image_source),
        'type', t.type,
        'size', t.size,
        'isComplete', t.is_complete,
        'leagueId', l.id,
        'leagueName', l.name,
        'yearCommenced', t.year_commenced,
        'startDate', t.start_date,
        'endDate', t.end_date,
        'champion', public.web_tournament_champion(t.id)
      ) order by (t.start_date is null) desc, t.start_date desc, lower(t.name))
      from dated t
      left join public.leagues l on l.id = t.league_id
      where (p_league_id is null or p_league_id = '' or t.league_id = p_league_id)
        and (p_year is null or (t.start_year <= p_year and t.end_year >= p_year))
    ), '[]'::jsonb),
    'leagues', coalesce((
      select jsonb_agg(jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) order by lower(l.name))
      from public.leagues l
      where exists (select 1 from public.tournaments t where t.league_id = l.id)
    ), '[]'::jsonb),
    'years', coalesce((
      select jsonb_agg(y order by y desc)
      from (select distinct generate_series(start_year, end_year) as y from dated where start_year is not null) years
    ), '[]'::jsonb)
  )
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
      select jsonb_agg(jsonb_build_object('_id', em.id, 'alias', em.alias, 'slug', em.slug) order by lower(em.alias))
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

grant execute on function public.web_tournaments(text, int) to anon, authenticated, service_role;
grant execute on function public.web_tournament_detail(text) to anon, authenticated, service_role;
