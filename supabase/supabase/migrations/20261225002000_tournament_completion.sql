-- A tournament is complete once its final has a winner (issue #48). The flag
-- used to be set by hand and disagreed with the brackets, so the final now
-- sets and clears it. It can still be turned on without a champion, for a
-- tournament whose final is not in the archive.

create or replace function public.tournament_has_champion(p_tournament_id text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.tournament_matches m
    join public.tournaments t on t.id = m.tournament_id
    where m.tournament_id = p_tournament_id
      and m.round = round(log(2, t.size))::int
      and m.winner_side is not null
  )
$$;

create or replace function public.tournaments_keep_complete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.is_complete := new.is_complete or public.tournament_has_champion(new.id);
  return new;
end;
$$;

drop trigger if exists tournaments_keep_complete on public.tournaments;
create trigger tournaments_keep_complete before update on public.tournaments
  for each row execute function public.tournaments_keep_complete();

create or replace function public.tournament_final_decided()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.tournaments t
     set is_complete = new.winner_side is not null
   where t.id = new.tournament_id
     and new.round = round(log(2, t.size))::int
     and t.is_complete is distinct from (new.winner_side is not null);
  return null;
end;
$$;

drop trigger if exists tournament_final_decided on public.tournament_matches;
create trigger tournament_final_decided after update of winner_side on public.tournament_matches
  for each row when (old.winner_side is distinct from new.winner_side)
  execute function public.tournament_final_decided();

revoke execute on function public.tournament_final_decided() from public, anon, authenticated;

-- The losing side of the final, for the website's table of champions.
create or replace function public.web_tournament_runner_up(p_tournament_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select case when m.winner_side is null then null else (
    select jsonb_agg(jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug, 'image', public.web_image(e.image, e.image_source)) order by s.ord)
    from unnest(public.tournament_side_emcees(p_tournament_id, m.round, 1, 3 - m.winner_side)) with ordinality s(id, ord)
    join public.emcees e on e.id = s.id
  ) end
  from public.tournament_matches m
  where m.tournament_id = p_tournament_id and m.position = 1
  order by m.round desc
  limit 1
$$;

grant execute on function public.web_tournament_runner_up(text) to anon, authenticated, service_role;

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
        'leagueSlug', l.slug,
        'yearCommenced', t.year_commenced,
        'startDate', t.start_date,
        'endDate', t.end_date,
        'champion', public.web_tournament_champion(t.id),
        'runnerUp', public.web_tournament_runner_up(t.id)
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

-- Corrections -------------------------------------------------------------------

update public.tournaments t
set is_complete = true
where not t.is_complete and public.tournament_has_champion(t.id);

-- Marked complete with an empty bracket.
update public.tournaments
set is_complete = false
where id = 'trn_491856cb-8318-4379-9464-61d89a10d7c2';

-- Gubat 10 was held on 14 May 2022 (fliptop.com.ph); the video descriptions,
-- where the recorded date came from, say 2021.
update public.events
set date = '2022-05-13T16:00:00Z'
where id = 'evt_53408d0b-278f-4850-afe6-e48a08dbf7fd' and date = '2021-05-13T16:00:00Z';

-- Shared links need the picture's size; new uploads carry it in the address.
-- Measured from the files on 2026-12-25.
update public.tournaments t
set image = t.image || '?--w=' || measured.size
from (
  values
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/isabuhay-tournament-1797597588887.webp', '632--h=316'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797598568630.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797599000064.webp', '1280--h=720'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797599419636.webp', '687--h=291'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797599765241.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797600017012.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797600253608.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797600501782.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797600701379.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797600988225.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797601215877.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797601419859.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797601641905.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/tournament/image-1797601827822.webp', '272--h=151')
) as measured (image, size)
where t.image = measured.image;
