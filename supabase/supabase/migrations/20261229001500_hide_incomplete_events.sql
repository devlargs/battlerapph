-- Incomplete events are left out of the public site (their battles stay,
-- without the event), and events take an optional YouTube playlist link that
-- the admin's Add multiple battles window reads.

alter table public.events add column youtube_playlist_url text
  constraint events_youtube_playlist_url_check check (
    youtube_playlist_url is null
    or youtube_playlist_url ~ '^https://www\.youtube\.com/playlist\?list=[A-Za-z0-9_-]+$'
  );

create or replace function public.web_event_detail(p_handle text)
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
    'note', ev.note,
    'image', public.web_image(ev.image, ev.image_source),
    'imageSource', public.web_image(ev.image, ev.image_source),
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
  )
  from (
    select * from public.events
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'events' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id and loc.is_complete
  where ev.is_complete
$$;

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
    'locationId', loc.id,
    'locationSlug', loc.slug,
    'locationName', loc.name,
    'imageSource', public.web_image(ev.image, ev.image_source),
    'cardImage', ev.card_image,
    'updatedAt', ev.updated_at
  )
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id and loc.is_complete
  where ev.id = p_event_id and ev.is_complete
$function$;

create or replace function public.web_search_events(
  p_query text default '',
  p_sort text default 'date_desc',
  p_league_id text default null,
  p_location_id text default null,
  p_limit integer default 24,
  p_offset integer default 0,
  p_year integer default null
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern
  ),
  scored as (
    select
      ev.id,
      ev.name,
      ev.date,
      case
        when q.text is null then 0
        when ev.name ilike q.pattern or ev.slug ilike q.pattern then 2
        when extensions.word_similarity(q.text, ev.name) >= 0.5 then 1
        else -1
      end as score
    from public.events ev
    cross join q
    where ev.is_complete
      and (p_league_id is null or ev.league_id = p_league_id)
      and (p_location_id is null or ev.location_id = p_location_id)
      and (p_year is null or extract(year from ev.date at time zone 'Asia/Manila') = p_year)
  ),
  matches as (
    select * from scored where score >= 0
  ),
  views as (
    select main.event_id, sum(g.youtube_views)::bigint as total
    from public.battles main
    join public.battles g on g.id = main.id or g.part_of = main.id
    where p_sort = 'views_desc'
      and main.part_of is null
      and main.event_id in (select id from matches)
    group by main.event_id
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'views_desc' then coalesce(v.total, 0) end desc,
        case when p_sort = 'date_asc' then m.date end asc nulls last,
        case when p_sort = 'name_asc' then lower(m.name) end asc,
        case when p_sort = 'name_desc' then lower(m.name) end desc,
        m.date desc nulls last,
        m.id
    ) as position
    from matches m
    left join views v on v.event_id = m.id
    order by position
    limit public.web_clamp(p_limit, 1, 500)
    offset greatest(coalesce(p_offset, 0), 0)
  ),
  page_views as (
    select main.event_id, coalesce(sum(g.youtube_views), 0)::bigint as total
    from public.battles main
    join public.battles g on g.id = main.id or g.part_of = main.id
    where main.part_of is null
      and main.event_id in (select id from page)
    group by main.event_id
  )
  select jsonb_build_object(
    'hits', coalesce((
      select jsonb_agg(
        public.web_event_hit(page.id) || jsonb_build_object('totalViews', coalesce(pv.total, 0))
        order by page.position
      )
      from page
      left join page_views pv on pv.event_id = page.id
    ), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 500),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

create or replace function public.web_filter_events(p_league_id text default null)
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
    'leagueId', ev.league_id,
    'leagueName', l.name
  ) order by lower(ev.name)), '[]'::jsonb)
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  where ev.is_complete and (p_league_id is null or ev.league_id = p_league_id)
$$;

create or replace function public.web_event_years(p_league_id text default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('year', y.year, 'events', y.events, 'updatedAt', y.updated_at)
    order by y.year desc
  ), '[]'::jsonb)
  from (
    select
      extract(year from ev.date at time zone 'Asia/Manila')::integer as year,
      count(*) as events,
      max(ev.updated_at) as updated_at
    from public.events ev
    where ev.date is not null and ev.is_complete
      and (p_league_id is null or ev.league_id = p_league_id)
    group by 1
  ) y
$$;

create or replace function public.web_event_neighbours(p_event_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with dated as (
    select
      ev.id,
      ev.name,
      ev.slug,
      ev.date,
      ev.league_id,
      (ev.date at time zone 'Asia/Manila')::date as day,
      lower(ev.name) as sort_name
    from public.events ev
    where ev.date is not null and ev.is_complete
  ),
  this as (
    select * from dated where id = p_event_id
  )
  select jsonb_build_object(
    'previous', (
      select jsonb_build_object('_id', d.id, 'name', d.name, 'slug', d.slug, 'date', d.date)
      from dated d
      join this t on d.league_id is not distinct from t.league_id
      where (d.day, d.sort_name, d.id) < (t.day, t.sort_name, t.id)
      order by d.day desc, d.sort_name desc, d.id desc
      limit 1
    ),
    'next', (
      select jsonb_build_object('_id', d.id, 'name', d.name, 'slug', d.slug, 'date', d.date)
      from dated d
      join this t on d.league_id is not distinct from t.league_id
      where (d.day, d.sort_name, d.id) > (t.day, t.sort_name, t.id)
      order by d.day, d.sort_name, d.id
      limit 1
    )
  )
$$;

create or replace function public.web_sitemap_rows(p_kind text)
returns table (handle text, updated_at timestamptz, created_at timestamptz, id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_kind = 'battles' then
    return query
      select coalesce(b.slug, b.id), b.updated_at, b.created_at, b.id
      from public.battles b
      where case
        when b.id in (select w.battle_id from public.battle_lyric_words w where cardinality(w.word_ids) > 0) then true
        else coalesce(trim(b.verse), '') <> ''
      end;
  elsif p_kind = 'emcees' then
    return query select coalesce(e.slug, e.id), e.updated_at, e.created_at, e.id from public.emcees e;
  elsif p_kind = 'events' then
    return query select coalesce(ev.slug, ev.id), ev.updated_at, ev.created_at, ev.id from public.events ev where ev.is_complete;
  elsif p_kind = 'locations' then
    return query
      select coalesce(l.slug, l.id), greatest(l.updated_at, max(ev.updated_at)), l.created_at, l.id
      from public.locations l
      left join public.events ev on ev.location_id = l.id
      where l.is_complete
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

create or replace function public.web_site_stats()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'battles', (select count(*) from public.battles where part_of is null),
    'emcees', (select count(*) from public.emcees),
    'events', (select count(*) from public.events where is_complete),
    'leagues', (select count(*) from public.leagues),
    'locations', (select count(*) from public.locations where is_complete),
    'lines', (
      select greatest(c.reltuples, 0)::bigint
      from pg_catalog.pg_class c
      where c.oid = 'public.battle_lines'::regclass
    )
  )
$$;

create or replace function public.web_locations(p_limit integer default 100, p_offset integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'locations', coalesce((
      select jsonb_agg(
        (public.web_location_json(page.loc) - 'googleEmbedUrl') || jsonb_build_object(
          'eventCount', coalesce(held.event_count, 0),
          'firstEventYear', held.first_year,
          'lastEventYear', held.last_year
        )
        order by lower((page.loc).name)
      )
      from (
        select loc
        from public.locations loc
        where loc.is_complete
        order by lower(loc.name)
        limit public.web_clamp(p_limit, 1, 1000)
        offset greatest(coalesce(p_offset, 0), 0)
      ) page
      left join (
        select
          ev.location_id,
          count(*)::integer as event_count,
          extract(year from min(ev.date) at time zone 'Asia/Manila')::integer as first_year,
          extract(year from max(ev.date) at time zone 'Asia/Manila')::integer as last_year
        from public.events ev
        where ev.location_id is not null and ev.is_complete
        group by ev.location_id
      ) held on held.location_id = (page.loc).id
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.locations where is_complete)
  )
$$;

create or replace function public.web_top_locations(p_limit integer default 8, p_min_events integer default 2)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'locations', coalesce((
      select jsonb_agg(
        public.web_location_json(ranked.loc) || jsonb_build_object('eventCount', ranked.event_count)
        order by ranked.event_count desc, lower((ranked.loc).name)
      )
      from (
        select loc, counts.event_count
        from public.locations loc
        join (
          select location_id, count(*)::integer as event_count
          from public.events
          where location_id is not null and is_complete
          group by location_id
        ) counts on counts.location_id = loc.id
        where loc.is_complete
          and counts.event_count >= greatest(coalesce(p_min_events, 1), 1)
        order by counts.event_count desc, lower(loc.name)
        limit public.web_clamp(p_limit, 1, 100)
      ) ranked
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.locations where is_complete)
  )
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
  where ev.location_id = p_location_id and ev.is_complete
$$;

create or replace function public.web_location_lineups(p_location_id text, p_limit integer default 20)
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
        where ev.location_id = p_location_id and ev.is_complete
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

create or replace function public.web_league_detail(p_handle text)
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
    select ev.id, ev.name, ev.date, ev.is_complete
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
    'founderProfiles', coalesce((
      select jsonb_agg(jsonb_build_object(
        '_id', f.id,
        'alias', f.alias,
        'firstName', coalesce(nullif(trim(f.first_name), ''), nullif(trim(e.first_name), '')),
        'lastName', coalesce(nullif(trim(f.last_name), ''), nullif(trim(e.last_name), '')),
        'image', coalesce(e.face_image, public.web_image(e.image, e.image_source), public.web_image(f.image, f.image_source)),
        'website', nullif(trim(f.website), ''),
        'facebook', coalesce(nullif(trim(f.facebook), ''), nullif(trim(e.facebook), '')),
        'instagram', coalesce(nullif(trim(f.instagram), ''), nullif(trim(e.instagram), '')),
        'twitter', coalesce(nullif(trim(f.twitter), ''), nullif(trim(e.twitter), '')),
        'youtube', nullif(trim(e.youtube), ''),
        'spotify', nullif(trim(e.spotify), ''),
        'emcee', case when e.id is null then null else jsonb_build_object('_id', e.id, 'alias', e.alias, 'slug', e.slug) end
      ) order by lf.position)
      from public.league_founders lf
      join public.founders f on f.id = lf.founder_id
      left join public.emcees e on e.id = f.emcee_id
      where lf.league_id = l.id
    ), '[]'::jsonb),
    'eventCount', (select count(*) from league_events where is_complete),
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
        select * from league_events where is_complete order by date desc nulls last, lower(name), id limit 6
      ) latest
    ), '[]'::jsonb)
  )
  from league l
$$;

create or replace function public.web_leagues()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with held as (
    select
      ev.league_id,
      count(*)::integer as event_count,
      extract(year from min(ev.date) at time zone 'Asia/Manila')::integer as first_year,
      extract(year from max(ev.date) at time zone 'Asia/Manila')::integer as last_year
    from public.events ev
    where ev.league_id is not null and ev.is_complete
    group by ev.league_id
  ),
  fought as (
    select
      ev.league_id,
      count(distinct b.id)::integer as battle_count,
      count(distinct be.emcee_id)::integer as emcee_count
    from public.battles b
    join public.events ev on ev.id = b.event_id
    left join public.battle_emcees be on be.battle_id = b.id
    where b.part_of is null and ev.league_id is not null
    group by ev.league_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', l.id,
    'name', l.name,
    'slug', l.slug,
    'about', nullif(trim(l.about), ''),
    'image', public.web_image(l.image, l.image_source),
    'eventCount', coalesce(held.event_count, 0),
    'battleCount', coalesce(fought.battle_count, 0),
    'emceeCount', coalesce(fought.emcee_count, 0),
    'firstEventYear', held.first_year,
    'lastEventYear', held.last_year
  ) order by coalesce(held.event_count, 0) desc, lower(l.name), l.id), '[]'::jsonb)
  from public.leagues l
  left join held on held.league_id = l.id
  left join fought on fought.league_id = l.id
$$;

create or replace function public.web_emcee_latest_events(p_emcee_id text, p_limit integer default 5)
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
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'venue', jsonb_build_object(
      '_id', loc.id,
      'name', loc.name,
      'slug', loc.slug,
      'address', nullif(trim(loc.address), ''),
      'province', nullif(trim(loc.province), ''),
      'region', nullif(trim(loc.region), '')
    )
  ) order by ev.date desc, ev.id), '[]'::jsonb)
  from (
    select e.*
    from public.events e
    where e.date is not null and e.is_complete
      and exists (select 1 from public.locations lo where lo.id = e.location_id and lo.is_complete)
      and exists (
        select 1
        from public.battles b
        join public.battle_emcees be on be.battle_id = b.id
        where b.event_id = e.id and be.emcee_id = p_emcee_id
      )
    order by e.date desc, e.id
    limit public.web_clamp(p_limit, 1, 20)
  ) ev
  join public.locations loc on loc.id = ev.location_id
  left join public.leagues l on l.id = ev.league_id
$$;

create or replace function public.web_battle_card(p_battle_id text)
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
    'isMainEvent', (select m.is_main_event from public.battles m where m.id = grp.main_id),
    'youtubeId', b.youtube_id,
    'youtubeVideoUrls', to_jsonb(b.youtube_video_urls),
    'youtubeViews', public.web_battle_group_views(grp.main_id),
    'updatedAt', b.updated_at,
    'createdAt', b.created_at,
    'partNumber', case
      when b.part_of is not null then b.part_number::int
      when jsonb_array_length(grp.parts) > 0 then 1
    end,
    'partOf', (
      select jsonb_build_object('_id', m.id, 'name', m.name, 'slug', m.slug)
      from public.battles m where m.id = b.part_of
    ),
    'parts', grp.parts,
    'emcees', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) order by be.position)
      from public.battle_emcees be
      where be.battle_id = b.id
    ), '[]'::jsonb),
    'winners', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) order by be.position)
      from public.battle_emcees be
      where be.battle_id = grp.main_id and be.is_winner
    ), '[]'::jsonb),
    'event', jsonb_build_object(
      '_id', coalesce(vev.id, ''),
      'name', coalesce(vev.name, ''),
      'slug', vev.slug,
      'date', vev.date,
      'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
      'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
    )
  )
  from public.battles b
  cross join lateral (
    select
      coalesce(b.part_of, b.id) as main_id,
      case when exists (select 1 from public.battles x where x.part_of = coalesce(b.part_of, b.id)) then (
        select jsonb_agg(jsonb_build_object(
          '_id', g.id,
          'name', g.name,
          'slug', g.slug,
          'partNumber', coalesce(g.part_number::int, 1),
          'youtubeId', g.youtube_id,
          'youtubeViews', g.youtube_views
        ) order by coalesce(g.part_number, 1), g.id)
        from public.battles g
        where g.id = coalesce(b.part_of, b.id) or g.part_of = coalesce(b.part_of, b.id)
      ) else '[]'::jsonb end as parts
  ) grp
  left join public.events ev on ev.id = b.event_id
  left join public.events vev on vev.id = b.event_id and vev.is_complete
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = vev.location_id and loc.is_complete
  where b.id = p_battle_id
$$;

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
    'eventId', vev.id,
    'eventName', vev.name,
    'eventSlug', vev.slug,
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
  left join public.events vev on vev.id = b.event_id and vev.is_complete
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

create or replace function public.web_battle_detail(p_handle text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with battle as (
    select * from public.battles
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'battles' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ),
  hidden_lines as (
    select (v ->> 'id')::int as line_id
    from battle
    cross join lateral jsonb_array_elements(
      case when battle.verses @> '[{"hidden": true}]' then battle.verses else '[]'::jsonb end
    ) v
    where v @> '{"hidden": true}'
  ),
  -- A group spans its shown lines only; no first line means all are hidden.
  groups as (
    select g.*, shown.first_line_id, shown.last_line_id
    from public.verse_groups g
    join battle on battle.id = g.battle_id
    cross join lateral (
      select min(n) as first_line_id, max(n) as last_line_id
      from generate_series(g.start_line_id, g.end_line_id) n
      where n not in (select h.line_id from hidden_lines h)
    ) shown
  ),
  refs as (
    select
      r.*,
      g.battle_id as group_battle_id,
      g.label as group_label,
      g.start_line_id as group_start_line_id,
      g.start_line_uid as group_start_line_uid,
      g.end_line_id as group_end_line_id,
      case
        when nullif(trim(r.target_battle_id), '') is not null then trim(r.target_battle_id)
        when r.target_verse_group_id is not null then coalesce(g.battle_id, r.source_battle_id)
        else r.source_battle_id
      end as link_battle_id
    from public.verse_references r
    join battle on battle.id = r.source_battle_id
    left join public.verse_groups g on g.id = r.target_verse_group_id
    where not exists (select 1 from hidden_lines h where h.line_id = r.line_id)
      and not exists (select 1 from groups own where own.id = r.verse_group_id and own.first_line_id is null)
  ),
  resolved as (
    select
      refs.*,
      lb.slug as link_slug,
      lb.name as link_name,
      tb.slug as target_slug,
      case
        when refs.kind in ('line-reference', 'line-parody')
          then public.web_find_line(refs.link_battle_id, refs.target_line_id, refs.target_line_uid)
        when refs.kind in ('line-verse-group', 'verse-group-parody', 'highlight-verse-group') and refs.group_battle_id is not null
          then coalesce(
            public.web_find_line(refs.link_battle_id, refs.group_start_line_id, refs.group_start_line_uid),
            (
              select bl
              from public.battle_lines bl
              where bl.battle_id = refs.link_battle_id
                and bl.line_id > refs.group_start_line_id
                and bl.line_id <= refs.group_end_line_id
              order by bl.line_id
              limit 1
            )
          )
      end as target_line
    from refs
    left join public.battles lb on lb.id = refs.link_battle_id
    left join public.battles tb on tb.id = refs.target_battle_id
  )
  select public.web_battle_card(b.id) || jsonb_build_object(
    -- The old plain transcript would still hold the hidden lines.
    'verse', case when not exists (select 1 from hidden_lines) then b.verse end,
    'isDraft', b.status = 'IN_PROGRESS',
    'youtubeViews', b.youtube_views,
    'youtubePublishedAt', b.youtube_published_at,
    'youtubeDurationSeconds', b.youtube_duration_seconds,
    'youtubeLikes', b.youtube_likes,
    'youtubeStatsUpdatedAt', b.youtube_stats_updated_at,
    'youtubeHdThumbnail', coalesce(b.youtube_hd_thumbnail, false),
    'venue', (
      select jsonb_build_object(
        '_id', loc.id,
        'name', loc.name,
        'slug', loc.slug,
        'address', nullif(trim(loc.address), ''),
        'province', nullif(trim(loc.province), ''),
        'region', nullif(trim(loc.region), '')
      )
      from public.events ev
      join public.locations loc on loc.id = ev.location_id and loc.is_complete
      where ev.id = b.event_id and ev.is_complete
    ),
    'verses', case when exists (select 1 from hidden_lines) then coalesce((
      select jsonb_agg(v order by ord)
      from jsonb_array_elements(b.verses) with ordinality as x(v, ord)
      where not v @> '{"hidden": true}'
    ), '[]'::jsonb) else b.verses end,
    'rhymeTags', case when exists (select 1 from hidden_lines) then (
      select jsonb_agg(t order by ord)
      from jsonb_array_elements(b.rhyme_tags) with ordinality as x(t, ord)
      where (t ->> 'lineId')::int not in (select h.line_id from hidden_lines h)
    ) else b.rhyme_tags end,
    'emcees', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) || jsonb_build_object(
        'wins', coalesce(rec.wins, 0),
        'losses', coalesce(rec.losses, 0),
        'shortDescription', e.short_description
      ) order by be.position)
      from public.battle_emcees be
      join public.emcees e on e.id = be.emcee_id
      left join public.emcee_records(array[be.emcee_id]) rec on true
      where be.battle_id = b.id
    ), '[]'::jsonb),
    'teams', case
      when b.type in ('TWO_VS_TWO', 'THREE_VS_THREE', 'FIVE_VS_FIVE')
        and exists (select 1 from public.battle_emcees w where w.battle_id = b.id and w.is_winner)
      then (
        select jsonb_agg(jsonb_build_object(
          'emceeIds', to_jsonb(side.ids),
          'wins', team.wins,
          'losses', team.losses
        ) order by side.first_position, side.ids[1])
        from (
          select array_agg(be.emcee_id order by be.position, be.emcee_id) as ids, min(be.position) as first_position
          from public.battle_emcees be
          where be.battle_id = b.id
          group by be.is_winner
        ) side
        cross join lateral (
          select
            count(*) filter (where together.winner) as wins,
            count(*) filter (where not together.winner) as losses
          from (
            select bool_and(r.winner) as winner
            from public.battle_records r
            where r.battle_type = b.type and r.participant_id = any(side.ids)
            group by r.battle_id
            having count(*) = cardinality(side.ids) and bool_and(r.winner) = bool_or(r.winner)
          ) together
        ) team
      )
    end,
    'verseGroups', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id,
        'label', g.label,
        'explanation', g.explanation,
        'roundNumber', g.round_number,
        'speaker', g.speaker,
        'startLineId', g.first_line_id,
        'endLineId', g.last_line_id,
        'techniques', to_jsonb(g.techniques)
      ) order by g.round_number, g.first_line_id, g.id)
      from groups g
      where g.first_line_id is not null
    ), '[]'::jsonb),
    'references', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'scope', r.scope,
        'kind', r.kind,
        'lineId', r.line_id,
        'lineUid', r.line_uid,
        'verseGroupId', r.verse_group_id,
        'start', r.start_index,
        'end', r.end_index,
        'targetLineId', r.target_line_id,
        'targetLineUid', r.target_line_uid,
        'targetVerseGroupId', r.target_verse_group_id,
        'targetEmceeId', r.target_emcee_id,
        'targetEmceeSlug', (select e.slug from public.emcees e where e.id = r.target_emcee_id),
        'targetLeagueId', r.target_league_id,
        'targetLeagueSlug', (select l.slug from public.leagues l where l.id = r.target_league_id),
        'targetBattleId', r.target_battle_id,
        'targetBattleSlug', case
          when r.link_battle_id <> b.id then r.link_slug
          when r.target_battle_id is not null then r.target_slug
        end,
        'linkBattleId', r.link_battle_id,
        'linkBattleName', case when r.link_battle_id <> b.id then r.link_name end,
        'targetTimestamp', (r.target_line).timestamp,
        'targetLineText', case
          when r.kind in ('line-reference', 'line-parody') then nullif(trim((r.target_line).text), '')
          when r.kind in ('line-verse-group', 'verse-group-parody', 'highlight-verse-group') then nullif(trim(r.group_label), '')
        end,
        'targetEventId', r.target_event_id,
        'targetEventSlug', (select ev.slug from public.events ev where ev.id = r.target_event_id and ev.is_complete),
        'externalLabel', r.external_label,
        'externalUrl', r.external_url
      ) order by r.created_at, r.id)
      from resolved r
    ), '[]'::jsonb),
    'judging', coalesce((
      select jsonb_agg(jsonb_build_object(
        'content', j ->> 'content',
        'votedFor', coalesce(j -> 'votedFor', '[]'::jsonb),
        'judge', jsonb_build_object(
          'id', j ->> 'judgeId',
          'alias', coalesce(
            (select e.alias from public.emcees e where e.id = j ->> 'judgeId'),
            (select jd.name from public.judges jd where jd.id = j ->> 'judgeId'),
            'Unknown'
          ),
          'slug', (select e.slug from public.emcees e where e.id = j ->> 'judgeId')
        )
      ) order by ord)
      from jsonb_array_elements(b.judging) with ordinality as x(j, ord)
    ), '[]'::jsonb)
  )
  from battle b
$$;

create or replace function public.web_battle_emcee_battles(p_battle_id text, p_limit integer default 6)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'emceeId', be.emcee_id,
    'battles', others.battles
  ) order by be.position, be.emcee_id), '[]'::jsonb)
  from public.battles main
  join public.battle_emcees be on be.battle_id = main.id
  cross join lateral (
    select coalesce(jsonb_agg(jsonb_build_object(
      '_id', o.id,
      'name', o.name,
      'slug', o.slug,
      'eventName', o.event_name,
      'eventDate', o.event_date,
      'youtubeViews', o.views
    ) order by o.views desc, o.id), '[]'::jsonb) as battles
    from (
      select b.id, b.name, b.slug, ev.name as event_name, ev.date as event_date,
        public.web_battle_group_views(b.id) as views
      from public.battle_emcees other
      join public.battles b on b.id = other.battle_id
      left join public.events ev on ev.id = b.event_id and ev.is_complete
      where other.emcee_id = be.emcee_id
        and b.part_of is null
        and b.id <> coalesce(main.part_of, main.id)
      order by views desc, b.id
      limit public.web_clamp(p_limit, 1, 12)
    ) o
  ) others
  where main.id = p_battle_id
$$;

create or replace function public.web_battle_years()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('year', y.year, 'battles', y.battles, 'updatedAt', y.updated_at)
    order by y.year desc
  ), '[]'::jsonb)
  from (
    select
      extract(year from ev.date at time zone 'Asia/Manila')::integer as year,
      count(*) as battles,
      max(greatest(b.updated_at, ev.updated_at)) as updated_at
    from public.battles b
    join public.events ev on ev.id = b.event_id
    where b.part_of is null and ev.date is not null and ev.is_complete
    group by 1
  ) y
$$;

create or replace function public.web_year_battles(p_year integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      '_id', b.id,
      'name', b.name,
      'slug', b.slug,
      'type', b.type,
      'youtubeViews', public.web_battle_group_views(b.id),
      'eventId', ev.id,
      'eventName', ev.name,
      'eventSlug', ev.slug,
      'eventDate', ev.date
    )
    order by ev.date desc, ev.id, public.web_battle_group_views(b.id) desc, b.id
  ), '[]'::jsonb)
  from public.battles b
  join public.events ev on ev.id = b.event_id
  where b.part_of is null
    and ev.is_complete
    and p_year between 1900 and 9998
    and ev.date >= make_timestamptz(p_year, 1, 1, 0, 0, 0, 'Asia/Manila')
    and ev.date < make_timestamptz(p_year + 1, 1, 1, 0, 0, 0, 'Asia/Manila')
$$;

create or replace function public.web_sitemap_page(p_kind text, p_limit integer default 1000, p_offset integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with page as (
    select r.handle, r.updated_at, r.created_at, r.id
    from public.web_sitemap_rows(p_kind) r
    order by r.created_at, r.id
    limit public.web_clamp(p_limit, 1, 1000)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object('handle', p.handle, 'updatedAt', p.updated_at)
          || case when b.youtube_id is null then '{}'::jsonb else jsonb_build_object('video', jsonb_build_object(
            'youtubeId', b.youtube_id,
            'name', b.name,
            'hdThumbnail', coalesce(b.youtube_hd_thumbnail, false),
            'publishedAt', b.youtube_published_at,
            'durationSeconds', b.youtube_duration_seconds,
            'eventName', ev.name,
            'eventDate', ev.date,
            'createdAt', b.created_at
          )) end
        order by p.created_at, p.id)
      from page p
      left join public.battles b on p_kind = 'battles' and b.id = p.id
      left join public.events ev on ev.id = b.event_id and ev.is_complete
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.web_sitemap_rows(p_kind))
  )
$$;

create or replace function public.web_search_battles(
  p_query text default '',
  p_sort text default 'highest_viewed',
  p_league_id text default null,
  p_event_id text default null,
  p_emcee_id text default null,
  p_limit integer default 24,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with typed as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_search_subject(p_query) as subject
  ),
  q as (
    select
      typed.text,
      typed.subject,
      public.web_like_pattern(typed.text) as pattern,
      public.web_like_pattern(typed.subject) as subject_pattern,
      array(
        select word
        from unnest(public.web_search_words(regexp_replace(typed.subject, '\s+v\s+', ' ', 'gi'))) word
        where word not in ('vs', 'versus')
      ) as words,
      array(
        select trim(side)
        from regexp_split_to_table(typed.subject, '\s+(?:vs?\.?|versus)\s+', 'i') side
        where trim(side) <> ''
      ) as sides
    from typed
  ),
  emcee_words as materialized (
    select e.id, e.alias, public.web_search_words(e.alias) as words
    from public.emcees e
    where exists (select 1 from q where q.text is not null)
  ),
  lineups as materialized (
    select
      be.battle_id,
      array_agg(ew.alias) as aliases,
      string_agg(array_to_string(ew.words, ' '), ' ') as words,
      count(*) > 1 and bool_and(cardinality(ew.words) > 0 and ew.words <@ q.words) as is_named
    from public.battle_emcees be
    join emcee_words ew on ew.id = be.emcee_id
    cross join q
    group by be.battle_id
  ),
  candidates as (
    select
      b.id,
      b.name,
      b.slug,
      b.youtube_id,
      b.hashtags,
      case when ev.is_complete then ev.date end as event_date,
      lineup.aliases,
      string_to_array(lineup.words, ' ') as words,
      coalesce(lineup.is_named, false) as is_named
    from public.battles b
    left join public.events ev on ev.id = b.event_id
    left join lineups lineup on lineup.battle_id = b.id
    where b.part_of is null
      and (p_league_id is null or ev.league_id = p_league_id)
      and (p_event_id is null or b.event_id = p_event_id)
      and (p_emcee_id is null or exists (
        select 1 from public.battle_emcees be where be.battle_id = b.id and be.emcee_id = p_emcee_id
      ))
  ),
  scored as (
    select
      c.id,
      c.name,
      c.event_date,
      case
        when q.text is null then 0
        when c.is_named
          then 100 + cardinality(c.words) + case when c.name ilike q.subject_pattern then 0.5 else 0 end
        when cardinality(q.words) > 1
          and q.words <@ (public.web_search_words(c.name) || coalesce(c.words, '{}'))
          then 5
        when cardinality(q.sides) > 1
          and not exists (
            select 1 from unnest(q.sides) side
            where extensions.word_similarity(side, c.name) < 0.5
              and not exists (select 1 from unnest(c.aliases) a where extensions.word_similarity(side, a) >= 0.5)
          ) then 4
        when c.name ilike any (array[q.pattern, q.subject_pattern])
          or c.slug ilike any (array[q.pattern, q.subject_pattern])
          or c.youtube_id = q.text
          or exists (select 1 from unnest(c.hashtags) h where h ilike any (array[q.pattern, q.subject_pattern]))
          or exists (select 1 from unnest(c.aliases) a where a ilike any (array[q.pattern, q.subject_pattern]))
          then 3
        when extensions.word_similarity(q.subject, c.name) >= 0.5
          or exists (select 1 from unnest(c.aliases) a where extensions.word_similarity(q.subject, a) >= 0.5)
          then 2
        else -1
      end as score
    from candidates c
    cross join q
  ),
  matches as (
    select s.*, public.web_battle_group_views(s.id) as youtube_views
    from scored s
    where s.score >= 0
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'recent' then m.event_date end desc nulls last,
        case when p_sort = 'name_asc' then lower(m.name) end asc,
        m.youtube_views desc,
        m.id
    ) as position
    from matches m
    order by position
    limit public.web_clamp(p_limit, 1, 100)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'hits', coalesce((select jsonb_agg(public.web_battle_hit(page.id) order by page.position) from page), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;
