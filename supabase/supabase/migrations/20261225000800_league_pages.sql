-- League pages: /leagues/<slug or id> on the website.
-- Corrects the league's name (the slug stays 'fliptop'), adds the page's
-- detail function, gives list rows the league's slug so links go straight to
-- its address, and lists leagues in the sitemap. Every change to an existing
-- function only adds a field.

update public.leagues set name = 'FlipTop' where name = 'Fliptop';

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
    'leagueId', ev.league_id,
    'leagueName', l.name,
    'leagueSlug', l.slug,
    'emceeIds', coalesce(p.ids, '[]'::jsonb),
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
    'imageSource', public.web_image(ev.image, ev.image_source),
    'updatedAt', ev.updated_at
  )
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  where ev.id = p_event_id
$$;

create or replace function public.web_location_events(p_location_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', ev.id,
    'name', ev.name,
    'slug', ev.slug,
    'date', ev.date,
    'imageSource', public.web_image(ev.image, ev.image_source),
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end
  ) order by lower(ev.name)), '[]'::jsonb)
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  where ev.location_id = p_location_id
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
        'leagueSlug', l.slug,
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

-- One league by id, current slug or former slug. A battle in parts counts
-- once with its parts' views summed; an emcee counts once.
create function public.web_league_detail(p_handle text)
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

revoke all on function public.web_league_detail(text) from public;
grant execute on function public.web_league_detail(text) to anon, authenticated, service_role;

create or replace function public.web_sitemap_rows(p_kind text)
returns table (handle text, updated_at timestamptz, created_at timestamptz, id text)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if p_kind = 'battles' then
    return query select coalesce(b.slug, b.id), b.updated_at, b.created_at, b.id from public.battles b;
  elsif p_kind = 'emcees' then
    return query select coalesce(e.slug, e.id), e.updated_at, e.created_at, e.id from public.emcees e;
  elsif p_kind = 'events' then
    return query select coalesce(ev.slug, ev.id), ev.updated_at, ev.created_at, ev.id from public.events ev;
  elsif p_kind = 'locations' then
    return query
      select coalesce(l.slug, l.id), greatest(l.updated_at, max(ev.updated_at)), l.created_at, l.id
      from public.locations l
      left join public.events ev on ev.location_id = l.id
      group by l.id;
  elsif p_kind = 'tournaments' then
    return query
      select coalesce(t.slug, t.id), greatest(t.updated_at, max(m.updated_at)), t.created_at, t.id
      from public.tournaments t
      left join public.tournament_matches m on m.tournament_id = t.id
      group by t.id;
  elsif p_kind = 'leagues' then
    return query
      select coalesce(l.slug, l.id), greatest(l.updated_at, max(ev.updated_at)), l.created_at, l.id
      from public.leagues l
      left join public.events ev on ev.league_id = l.id
      group by l.id;
  else
    raise exception 'web_sitemap_kind: unknown kind %', p_kind;
  end if;
end;
$$;

create or replace function public.web_sitemap_index(p_chunk integer default 10000)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with kinds(kind) as (values ('battles'), ('emcees'), ('events'), ('locations'), ('tournaments'), ('leagues')),
  numbered as (
    select k.kind, r.updated_at,
      (row_number() over (partition by k.kind order by r.created_at, r.id) - 1) / greatest(coalesce(p_chunk, 10000), 1) as chunk
    from kinds k
    cross join lateral public.web_sitemap_rows(k.kind) r
  ),
  chunks as (
    select kind, chunk, max(updated_at) as lastmod from numbered group by kind, chunk
  )
  select jsonb_object_agg(k.kind, coalesce((
    select jsonb_agg(c.lastmod order by c.chunk) from chunks c where c.kind = k.kind
  ), '[]'::jsonb))
  from kinds k
$$;
