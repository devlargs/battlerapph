-- Public tournament reads for the website. A tournament has no date of its
-- own: its dates run from the earliest to the latest event date (UTC) of the
-- battles bound to its matches. web_tournaments lists every tournament with
-- its champion, filtered by league and by a year its dates touch, plus the
-- leagues and years that have tournaments (unfiltered, for the dropdowns).
-- web_tournament_detail returns one tournament's bracket by id or slug.

create or replace function public.web_tournament_dates(p_tournament_id text)
returns table (start_date timestamptz, end_date timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select min(ev.date), max(ev.date)
  from public.tournament_matches m
  join public.battles b on b.id = m.battle_id
  join public.events ev on ev.id = b.event_id
  where m.tournament_id = p_tournament_id and ev.date is not null
$$;

create or replace function public.web_tournament_champion(p_tournament_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select case when m.winner_side is null then null else (
    select coalesce(jsonb_agg(jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug) order by s.ord), '[]'::jsonb)
    from unnest(public.tournament_side_emcees(p_tournament_id, m.round, 1, m.winner_side)) with ordinality s(id, ord)
    join public.emcees e on e.id = s.id
  ) end
  from public.tournament_matches m
  where m.tournament_id = p_tournament_id and m.position = 1
  order by m.round desc
  limit 1
$$;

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

grant execute on function public.web_tournament_dates(text) to anon, authenticated, service_role;
grant execute on function public.web_tournament_champion(text) to anon, authenticated, service_role;
grant execute on function public.web_tournaments(text, int) to anon, authenticated, service_role;
grant execute on function public.web_tournament_detail(text) to anon, authenticated, service_role;
