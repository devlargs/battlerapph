-- Read side of the public website. Each function returns the JSON shape the
-- site's views already use (the old GraphQL / Meilisearch field names), so the
-- site maps nothing but the transport. Lists return { hits, totalHits } so
-- pagination never hits PostgREST's row cap. Everything is SECURITY INVOKER
-- and readable by anon, except web_previous_editors, which reads approved
-- feedback on behalf of anyone but exposes only an id and a username.

-- Helpers -----------------------------------------------------------------------

create function public.web_image(image text, image_source text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(nullif(trim(image), ''), nullif(trim(image_source), ''))
$$;

create function public.web_like_pattern(query text)
returns text
language sql
immutable
set search_path = ''
as $$
  select '%' || replace(replace(replace(trim(coalesce(query, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%'
$$;

-- Prefix full-text query over the words typed: "loon tug" matches
-- "Loonie ... tugma", the way the old search matched as you typed.
create function public.web_prefix_tsquery(query text)
returns tsquery
language sql
immutable
set search_path = ''
as $$
  select case when words is null then null else to_tsquery('simple', words) end
  from (
    select string_agg(m[1] || ':*', ' & ') as words
    from regexp_matches(lower(coalesce(query, '')), '([[:alnum:]]+)', 'g') as m
  ) s
$$;

create function public.web_clamp(value integer, low integer, high integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select least(greatest(coalesce(value, low), low), high)
$$;

create function public.web_emcee_ref(p_emcee_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'image', public.web_image(e.image, e.image_source),
    'imageSource', public.web_image(e.image, e.image_source)
  )
  from public.emcees e
  where e.id = p_emcee_id
$$;

-- A battle as every card and list shows it: participants in order, winners,
-- and the event with its league and location.
create function public.web_battle_card(p_battle_id text)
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
    'youtubeVideoUrls', to_jsonb(b.youtube_video_urls),
    'youtubeViews', b.youtube_views,
    'updatedAt', b.updated_at,
    'createdAt', b.created_at,
    'emcees', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) order by be.position)
      from public.battle_emcees be
      where be.battle_id = b.id
    ), '[]'::jsonb),
    'winners', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) order by be.position)
      from public.battle_emcees be
      where be.battle_id = b.id and be.is_winner
    ), '[]'::jsonb),
    'event', jsonb_build_object(
      '_id', coalesce(ev.id, ''),
      'name', coalesce(ev.name, ''),
      'slug', ev.slug,
      'date', ev.date,
      'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
      'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
    )
  )
  from public.battles b
  left join public.events ev on ev.id = b.event_id
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
  where b.id = p_battle_id
$$;

-- The flat battle row the browse page and the search box show.
create function public.web_battle_hit(p_battle_id text)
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
    'youtubeViews', b.youtube_views,
    'eventId', b.event_id,
    'eventName', ev.name,
    'leagueId', ev.league_id,
    'leagueName', l.name,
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

create function public.web_emcee_hit(p_emcee_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'firstName', e.first_name,
    'lastName', e.last_name,
    'otherAliases', to_jsonb(e.other_aliases),
    'shortDescription', e.short_description,
    'imageSource', public.web_image(e.image, e.image_source),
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
$$;

create function public.web_event_hit(p_event_id text)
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
    'locationId', ev.location_id,
    'imageSource', public.web_image(ev.image, ev.image_source),
    'updatedAt', ev.updated_at
  )
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  where ev.id = p_event_id
$$;

-- A verse line, found by uid first and by numeric id otherwise.
create function public.web_find_line(p_battle_id text, p_line_id integer, p_line_uid text)
returns public.battle_lines
language sql
stable
security invoker
set search_path = ''
as $$
  select bl.*
  from public.battle_lines bl
  where bl.battle_id = p_battle_id
    and ((nullif(trim(p_line_uid), '') is not null and bl.uid = trim(p_line_uid)) or bl.line_id = p_line_id)
  order by (bl.uid is not distinct from trim(p_line_uid)) desc
  limit 1
$$;

-- Detail pages ------------------------------------------------------------------

create function public.web_battle_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with battle as (
    select * from public.battles
    where id = p_handle or slug = p_handle
    order by (id = p_handle) desc
    limit 1
  ),
  refs as (
    select
      r.*,
      g.battle_id as group_battle_id,
      g.label as group_label,
      g.start_line_id as group_start_line_id,
      g.start_line_uid as group_start_line_uid,
      case
        when nullif(trim(r.target_battle_id), '') is not null then trim(r.target_battle_id)
        when r.target_verse_group_id is not null then coalesce(g.battle_id, r.source_battle_id)
        else r.source_battle_id
      end as link_battle_id
    from public.verse_references r
    join battle on battle.id = r.source_battle_id
    left join public.verse_groups g on g.id = r.target_verse_group_id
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
          then public.web_find_line(refs.link_battle_id, refs.group_start_line_id, refs.group_start_line_uid)
      end as target_line
    from refs
    left join public.battles lb on lb.id = refs.link_battle_id
    left join public.battles tb on tb.id = refs.target_battle_id
  )
  select public.web_battle_card(b.id) || jsonb_build_object(
    'verse', b.verse,
    'verses', b.verses,
    'rhymeTags', b.rhyme_tags,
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
    'verseGroups', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id,
        'label', g.label,
        'explanation', g.explanation,
        'roundNumber', g.round_number,
        'speaker', g.speaker,
        'startLineId', g.start_line_id,
        'endLineId', g.end_line_id,
        'techniques', to_jsonb(g.techniques)
      ) order by g.round_number, g.start_line_id, g.id)
      from public.verse_groups g
      where g.battle_id = b.id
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
        'targetLeagueId', r.target_league_id,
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
          )
        )
      ) order by ord)
      from jsonb_array_elements(b.judging) with ordinality as x(j, ord)
    ), '[]'::jsonb)
  )
  from battle b
$$;

create function public.web_emcee_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'firstName', e.first_name,
    'lastName', e.last_name,
    'image', public.web_image(e.image, e.image_source),
    'imageSource', public.web_image(e.image, e.image_source),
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
    order by (id = p_handle) desc
    limit 1
  ) e
  left join public.emcee_records(array[e.id]) rec on true
$$;

create function public.web_emcee_battles(p_emcee_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.web_battle_card(b.id) order by ev.date desc nulls last, b.name), '[]'::jsonb)
  from public.battles b
  left join public.events ev on ev.id = b.event_id
  where exists (select 1 from public.battle_emcees be where be.battle_id = b.id and be.emcee_id = p_emcee_id)
$$;

create function public.web_event_detail(p_handle text)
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
    'image', public.web_image(ev.image, ev.image_source),
    'imageSource', public.web_image(ev.image, ev.image_source),
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
  )
  from (
    select * from public.events
    where id = p_handle or slug = p_handle
    order by (id = p_handle) desc
    limit 1
  ) ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
$$;

create function public.web_event_battles(p_event_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.web_battle_card(b.id) order by b.name), '[]'::jsonb)
  from public.battles b
  where b.event_id = p_event_id
$$;

create function public.web_location_json(loc public.locations)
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
    'googleEmbedUrl', loc.google_embed_url
  )
$$;

create function public.web_location_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select public.web_location_json(loc)
  from public.locations loc
  where loc.id = p_handle or loc.slug = p_handle
  order by (loc.id = p_handle) desc
  limit 1
$$;

create function public.web_locations(p_limit integer default 100, p_offset integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'locations', coalesce((
      select jsonb_agg(public.web_location_json(page) order by lower(page.name))
      from (
        select * from public.locations
        order by lower(name)
        limit public.web_clamp(p_limit, 1, 1000)
        offset greatest(coalesce(p_offset, 0), 0)
      ) page
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.locations)
  )
$$;

create function public.web_location_events(p_location_id text)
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
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name) end
  ) order by lower(ev.name)), '[]'::jsonb)
  from public.events ev
  left join public.leagues l on l.id = ev.league_id
  where ev.location_id = p_location_id
$$;

-- Home --------------------------------------------------------------------------

create function public.web_recent_battles(
  p_limit integer default 3,
  p_exclude_battle_id text default null,
  p_league_id text default null
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.web_battle_card(recent.id) order by recent.created_at desc), '[]'::jsonb)
  from (
    select b.id, b.created_at
    from public.battles b
    left join public.events ev on ev.id = b.event_id
    where b.status = 'PUBLISHED'
      and (b.verse is not null or coalesce(jsonb_array_length(b.verses), 0) > 0)
      and (p_exclude_battle_id is null or b.id <> p_exclude_battle_id)
      and (p_league_id is null or ev.league_id = p_league_id)
    order by b.created_at desc, b.id
    limit public.web_clamp(p_limit, 1, 50)
  ) recent
$$;

create function public.web_featured_battle(p_month_year text default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', f.id,
    'monthYear', f.month_year,
    'battle', public.web_battle_card(f.battle_id)
  )
  from public.featured_battles f
  where f.month_year = coalesce(nullif(trim(p_month_year), ''), to_char(now(), 'YYYY-MM'))
$$;

create function public.web_site_stats()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'battles', (select count(*) from public.battles),
    'emcees', (select count(*) from public.emcees),
    'events', (select count(*) from public.events),
    'leagues', (select count(*) from public.leagues),
    'locations', (select count(*) from public.locations)
  )
$$;

-- Browse and search ---------------------------------------------------------------
-- Matching replaces the old search service: substring (trigram-indexed ILIKE)
-- and typo-tolerant word similarity on names and aliases, full text on verse
-- lines. Better matches rank first; the chosen sort orders within a rank.

create function public.web_search_battles(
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
security invoker
set search_path = ''
as $$
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern,
      public.web_prefix_tsquery(p_query) as tsq
  ),
  verse_hits as (
    select distinct bl.battle_id
    from public.battle_lines bl, q
    where q.tsq is not null and bl.search @@ q.tsq
  ),
  scored as (
    select
      b.id,
      b.name,
      b.youtube_views,
      b.updated_at,
      case
        when q.text is null then 0
        when b.name ilike q.pattern
          or b.slug ilike q.pattern
          or b.youtube_id = q.text
          or exists (select 1 from unnest(b.hashtags) h where h ilike q.pattern)
          or exists (
            select 1 from public.battle_emcees be join public.emcees e on e.id = be.emcee_id
            where be.battle_id = b.id and e.alias ilike q.pattern
          ) then 3
        when extensions.word_similarity(q.text, b.name) >= 0.5
          or exists (
            select 1 from public.battle_emcees be join public.emcees e on e.id = be.emcee_id
            where be.battle_id = b.id and extensions.word_similarity(q.text, e.alias) >= 0.5
          ) then 2
        when b.id in (select battle_id from verse_hits) then 1
        else -1
      end as score
    from public.battles b
    left join public.events ev on ev.id = b.event_id
    cross join q
    where (p_league_id is null or ev.league_id = p_league_id)
      and (p_event_id is null or b.event_id = p_event_id)
      and (p_emcee_id is null or exists (
        select 1 from public.battle_emcees be where be.battle_id = b.id and be.emcee_id = p_emcee_id
      ))
  ),
  matches as (
    select * from scored where score >= 0
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'recent' then m.updated_at end desc nulls last,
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

create function public.web_search_emcees(
  p_query text default '',
  p_sort text default 'alias_asc',
  p_limit integer default 24,
  p_offset integer default 0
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
      public.web_like_pattern(p_query) as pattern,
      trim(coalesce(p_query, '')) || '%' as prefix
  ),
  scored as (
    select
      e.id,
      e.alias,
      case
        when q.text is null then 0
        when e.alias ilike q.prefix then 4
        when e.alias ilike q.pattern
          or exists (select 1 from unnest(e.other_aliases) a where a ilike q.pattern) then 3
        when concat_ws(' ', e.first_name, e.last_name) ilike q.pattern
          or extensions.word_similarity(q.text, e.alias) >= 0.5 then 2
        when e.short_description ilike q.pattern or e.long_description ilike q.pattern then 1
        else -1
      end as score
    from public.emcees e
    cross join q
  ),
  matches as (
    select * from scored where score >= 0
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'alias_desc' then lower(m.alias) end desc,
        lower(m.alias),
        m.id
    ) as position
    from matches m
    order by position
    limit public.web_clamp(p_limit, 1, 100)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'hits', coalesce((select jsonb_agg(public.web_emcee_hit(page.id) order by page.position) from page), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

create function public.web_search_events(
  p_query text default '',
  p_sort text default 'date_desc',
  p_league_id text default null,
  p_location_id text default null,
  p_limit integer default 24,
  p_offset integer default 0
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
    where (p_league_id is null or ev.league_id = p_league_id)
      and (p_location_id is null or ev.location_id = p_location_id)
  ),
  matches as (
    select * from scored where score >= 0
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'date_asc' then m.date end asc nulls last,
        case when p_sort = 'name_asc' then lower(m.name) end asc,
        case when p_sort = 'name_desc' then lower(m.name) end desc,
        m.date desc nulls last,
        m.id
    ) as position
    from matches m
    order by position
    limit public.web_clamp(p_limit, 1, 500)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'hits', coalesce((select jsonb_agg(public.web_event_hit(page.id) order by page.position) from page), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 500),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

create function public.web_search_lines(
  p_query text,
  p_battle_id text default null,
  p_limit integer default 8,
  p_offset integer default 0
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
      public.web_like_pattern(p_query) as pattern,
      public.web_prefix_tsquery(p_query) as tsq
  ),
  matches as (
    select
      bl.battle_id,
      bl.line_id,
      coalesce(ts_rank(bl.search, q.tsq), 0)
        + case when bl.text ilike q.pattern then 1 else 0 end
        + extensions.word_similarity(q.text, bl.text) as rank
    from public.battle_lines bl
    cross join q
    where q.text is not null
      and (p_battle_id is null or bl.battle_id = p_battle_id)
      and ((q.tsq is not null and bl.search @@ q.tsq) or bl.text ilike q.pattern)
  ),
  page as (
    select m.*, row_number() over (order by m.rank desc, b.youtube_views desc, m.battle_id, m.line_id) as position
    from matches m
    join public.battles b on b.id = m.battle_id
    order by position
    limit public.web_clamp(p_limit, 1, 100)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'hits', coalesce((
      select jsonb_agg(jsonb_build_object(
        '_id', b.id || '_' || coalesce(bl.uid, bl.line_id::text),
        'battleId', b.id,
        'battleName', b.name,
        'battleSlug', b.slug,
        'lineId', bl.line_id,
        'lineUid', bl.uid,
        'speaker', bl.speaker,
        'text', bl.text,
        'roundNumber', bl.round_number,
        'timestamp', bl.timestamp,
        'eventId', b.event_id,
        'leagueId', ev.league_id
      ) order by page.position)
      from page
      join public.battle_lines bl on bl.battle_id = page.battle_id and bl.line_id = page.line_id
      join public.battles b on b.id = page.battle_id
      left join public.events ev on ev.id = b.event_id
    ), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

-- The search box: a few of each kind in one round trip.
create function public.web_omnisearch(p_query text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when nullif(trim(coalesce(p_query, '')), '') is null
      then jsonb_build_object('emcees', '[]'::jsonb, 'battles', '[]'::jsonb, 'events', '[]'::jsonb, 'verses', '[]'::jsonb)
    else jsonb_build_object(
      'emcees', public.web_search_emcees(p_query, 'alias_asc', 4, 0) -> 'hits',
      'battles', public.web_search_battles(p_query, 'highest_viewed', null, null, null, 4, 0) -> 'hits',
      'events', public.web_search_events(p_query, 'date_desc', null, null, 3, 0) -> 'hits',
      'verses', public.web_search_lines(p_query, null, 8, 0) -> 'hits'
    )
  end
$$;

create function public.web_filter_leagues()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) order by lower(l.name)), '[]'::jsonb)
  from public.leagues l
$$;

create function public.web_filter_events(p_league_id text default null)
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
  where p_league_id is null or ev.league_id = p_league_id
$$;

-- Leaderboards --------------------------------------------------------------------
-- The API's referenceLeaderboards: who and what gets referenced the most.

create function public.web_reference_leaderboards(p_limit integer default 20)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with lim as (
    select public.web_clamp(p_limit, 1, 50) as n
  ),
  target_counts as (
    select kind, target, count(*) as n
    from (
      select r.kind, case r.kind
        when 'highlight-emcee' then r.target_emcee_id
        when 'highlight-event' then r.target_event_id
        when 'highlight-league' then r.target_league_id
      end as target
      from public.verse_references r
      where r.kind in ('highlight-emcee', 'highlight-event', 'highlight-league')
    ) t
    where nullif(target, '') is not null
    group by kind, target
  ),
  target_ranked as (
    select tc.*, row_number() over (partition by tc.kind order by tc.n desc, tc.target) as rank
    from target_counts tc
  ),
  line_counts as (
    select
      r.kind,
      coalesce(r.target_battle_id, r.source_battle_id) as battle_id,
      coalesce(r.target_line_uid, r.target_line_id::text) as line_key,
      count(*) as n,
      min(r.target_line_id) as target_line_id,
      min(r.target_line_uid) as target_line_uid
    from public.verse_references r
    where r.kind in ('line-reference', 'line-parody')
    group by 1, 2, 3
  ),
  line_ranked as (
    select lc.*, row_number() over (partition by lc.kind order by lc.n desc, lc.battle_id, lc.line_key) as rank
    from line_counts lc
    where nullif(lc.battle_id, '') is not null and nullif(lc.line_key, '') is not null
  ),
  group_counts as (
    select
      case when r.kind = 'verse-group-parody' then 'parody' else 'reference' end as board,
      r.target_verse_group_id as group_id,
      count(*) as n
    from public.verse_references r
    where r.kind in ('line-verse-group', 'highlight-verse-group', 'verse-group-parody')
      and nullif(r.target_verse_group_id, '') is not null
    group by 1, 2
  ),
  group_ranked as (
    select gc.*, row_number() over (partition by gc.board order by gc.n desc, gc.group_id) as rank
    from group_counts gc
  ),
  entity_boards as (
    select tr.kind, jsonb_agg(
      jsonb_build_object('rank', tr.rank, 'referenceCount', tr.n)
      || case tr.kind
        when 'highlight-emcee' then jsonb_build_object(
          'label', coalesce(e.alias, 'Unknown emcee'), 'emceeId', tr.target, 'emceeSlug', coalesce(e.slug, tr.target))
        when 'highlight-event' then jsonb_build_object(
          'label', coalesce(ev.name, 'Unknown event'), 'eventId', tr.target, 'eventSlug', coalesce(ev.slug, tr.target))
        else jsonb_build_object(
          'label', coalesce(l.name, 'Unknown league'), 'leagueId', tr.target, 'leagueSlug', coalesce(l.slug, tr.target))
      end
      order by tr.rank
    ) as entries
    from target_ranked tr
    left join public.emcees e on tr.kind = 'highlight-emcee' and e.id = tr.target
    left join public.events ev on tr.kind = 'highlight-event' and ev.id = tr.target
    left join public.leagues l on tr.kind = 'highlight-league' and l.id = tr.target
    where tr.rank <= (select n from lim)
    group by tr.kind
  ),
  line_boards as (
    select lr.kind, jsonb_agg(jsonb_build_object(
      'rank', lr.rank,
      'referenceCount', lr.n,
      'label', case
        when line.text is null then 'Line ' || coalesce(lr.target_line_id::text, lr.line_key)
        when length(trim(line.text)) <= 72 then trim(line.text)
        else left(trim(line.text), 72) || '…'
      end,
      'subtitle', b.name,
      'battleId', lr.battle_id,
      'battleSlug', coalesce(b.slug, lr.battle_id),
      'lineId', coalesce(lr.target_line_id, line.line_id),
      'lineUid', coalesce(lr.target_line_uid, line.uid),
      'lineTimestamp', line.timestamp
    ) order by lr.rank) as entries
    from line_ranked lr
    left join public.battles b on b.id = lr.battle_id
    left join lateral (
      select * from public.web_find_line(lr.battle_id, lr.target_line_id, coalesce(lr.target_line_uid, lr.line_key))
    ) line on line.battle_id is not null
    where lr.rank <= (select n from lim)
    group by lr.kind
  ),
  group_boards as (
    select gr.board, jsonb_agg(jsonb_build_object(
      'rank', gr.rank,
      'referenceCount', gr.n,
      'label', coalesce(nullif(trim(g.label), ''), 'Verse group ' || left(gr.group_id, 8)),
      'subtitle', b.name,
      'verseGroupId', gr.group_id,
      'battleId', g.battle_id,
      'battleSlug', coalesce(b.slug, g.battle_id),
      'lineId', g.start_line_id,
      'lineUid', g.start_line_uid,
      'lineTimestamp', line.timestamp
    ) order by gr.rank) as entries
    from group_ranked gr
    left join public.verse_groups g on g.id = gr.group_id
    left join public.battles b on b.id = g.battle_id
    left join lateral (
      select * from public.web_find_line(g.battle_id, g.start_line_id, g.start_line_uid)
    ) line on line.battle_id is not null
    where gr.rank <= (select n from lim)
    group by gr.board
  )
  select jsonb_build_object(
    'referencedEmcees', coalesce((select entries from entity_boards where kind = 'highlight-emcee'), '[]'::jsonb),
    'referencedEvents', coalesce((select entries from entity_boards where kind = 'highlight-event'), '[]'::jsonb),
    'referencedLeagues', coalesce((select entries from entity_boards where kind = 'highlight-league'), '[]'::jsonb),
    'referencedLines', coalesce((select entries from line_boards where kind = 'line-reference'), '[]'::jsonb),
    'referencedVerseGroups', coalesce((select entries from group_boards where board = 'reference'), '[]'::jsonb),
    'parodiedLines', coalesce((select entries from line_boards where kind = 'line-parody'), '[]'::jsonb),
    'parodiedVerseGroups', coalesce((select entries from group_boards where board = 'parody'), '[]'::jsonb)
  )
$$;

-- Sitemap -------------------------------------------------------------------------

create function public.web_sitemap_page(p_kind text, p_limit integer default 1000, p_offset integer default 0)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  page_size integer := public.web_clamp(p_limit, 1, 1000);
  skip integer := greatest(coalesce(p_offset, 0), 0);
  items jsonb;
  total bigint;
begin
  if p_kind = 'battles' then
    select count(*) into total from public.battles;
    select coalesce(jsonb_agg(jsonb_build_object('handle', coalesce(x.slug, x.id), 'updatedAt', x.updated_at) order by x.updated_at desc, x.id), '[]'::jsonb)
    into items
    from (select id, slug, updated_at from public.battles order by updated_at desc, id limit page_size offset skip) x;
  elsif p_kind = 'emcees' then
    select count(*) into total from public.emcees;
    select coalesce(jsonb_agg(jsonb_build_object('handle', coalesce(x.slug, x.id), 'updatedAt', x.updated_at) order by x.updated_at desc, x.id), '[]'::jsonb)
    into items
    from (select id, slug, updated_at from public.emcees order by updated_at desc, id limit page_size offset skip) x;
  elsif p_kind = 'events' then
    select count(*) into total from public.events;
    select coalesce(jsonb_agg(jsonb_build_object('handle', coalesce(x.slug, x.id), 'updatedAt', x.updated_at) order by x.updated_at desc, x.id), '[]'::jsonb)
    into items
    from (select id, slug, updated_at from public.events order by updated_at desc, id limit page_size offset skip) x;
  elsif p_kind = 'locations' then
    select count(*) into total from public.locations;
    select coalesce(jsonb_agg(jsonb_build_object('handle', coalesce(x.slug, x.id)) order by lower(x.name), x.id), '[]'::jsonb)
    into items
    from (select id, slug, name from public.locations order by lower(name), id limit page_size offset skip) x;
  else
    raise exception 'web_sitemap_kind: unknown kind %', p_kind;
  end if;
  return jsonb_build_object('items', items, 'totalCount', total);
end;
$$;

-- Annotations and feedback ------------------------------------------------------

create function public.web_battle_annotations(p_battle_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', a.id,
    'battleId', a.battle_id,
    'lineUid', a.line_uid,
    'lineId', a.line_id,
    'start', a.start_index,
    'end', a.end_index,
    'body', a.body,
    'createdAt', a.created_at,
    'author', jsonb_build_object('username', coalesce(p.username, 'Unknown'))
  ) order by a.created_at, a.id), '[]'::jsonb)
  from public.line_annotations a
  left join public.public_profiles(array[a.created_by]) p on true
  where a.battle_id = p_battle_id
$$;

-- Up to three admins who approved earlier edits of a page (the newest approval
-- is skipped, as the API did, because the page already credits it).
create function public.web_previous_editors(p_page_id text)
returns table (id uuid, username text)
language sql
stable
security definer
set search_path = ''
as $$
  with approved as (
    select f.updated_by, f.created_at
    from public.feedbacks f
    where f.page_id = p_page_id and f.status = 'approved'
    order by f.created_at desc, f.id
    offset 1
    limit 50
  ),
  latest as (
    select distinct on (a.updated_by) a.updated_by, a.created_at
    from approved a
    where a.updated_by is not null
    order by a.updated_by, a.created_at desc
  )
  select p.id, p.username
  from latest
  join public.profiles p on p.id = latest.updated_by
  order by latest.created_at desc, p.id
  limit 3
$$;

-- Grants ----------------------------------------------------------------------------

do $$
declare
  fn text;
begin
  foreach fn in array array[
    'web_image(text, text)',
    'web_like_pattern(text)',
    'web_prefix_tsquery(text)',
    'web_clamp(integer, integer, integer)',
    'web_emcee_ref(text)',
    'web_battle_card(text)',
    'web_battle_hit(text)',
    'web_emcee_hit(text)',
    'web_event_hit(text)',
    'web_find_line(text, integer, text)',
    'web_battle_detail(text)',
    'web_emcee_detail(text)',
    'web_emcee_battles(text)',
    'web_event_detail(text)',
    'web_event_battles(text)',
    'web_location_json(public.locations)',
    'web_location_detail(text)',
    'web_locations(integer, integer)',
    'web_location_events(text)',
    'web_recent_battles(integer, text, text)',
    'web_featured_battle(text)',
    'web_site_stats()',
    'web_search_battles(text, text, text, text, text, integer, integer)',
    'web_search_emcees(text, text, integer, integer)',
    'web_search_events(text, text, text, text, integer, integer)',
    'web_search_lines(text, text, integer, integer)',
    'web_omnisearch(text)',
    'web_filter_leagues()',
    'web_filter_events(text)',
    'web_reference_leaderboards(integer)',
    'web_sitemap_page(text, integer, integer)',
    'web_battle_annotations(text)',
    'web_previous_editors(text)'
  ] loop
    execute format('grant execute on function public.%s to anon, authenticated, service_role', fn);
  end loop;
end;
$$;
