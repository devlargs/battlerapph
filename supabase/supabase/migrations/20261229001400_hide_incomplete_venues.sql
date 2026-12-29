-- Venues whose Complete switch is off are left out of every public read.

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
        where ev.location_id is not null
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
          where location_id is not null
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

create or replace function public.web_location_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select public.web_location_json(loc)
  from public.locations loc
  where loc.is_complete
    and (loc.id = p_handle or loc.slug = p_handle
      or loc.id = (select h.record_id from public.slug_history h where h.table_name = 'locations' and h.slug = p_handle))
  order by (loc.id = p_handle) desc, (loc.slug is not distinct from p_handle) desc
  limit 1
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
    return query select coalesce(ev.slug, ev.id), ev.updated_at, ev.created_at, ev.id from public.events ev;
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
    'events', (select count(*) from public.events),
    'leagues', (select count(*) from public.leagues),
    'locations', (select count(*) from public.locations where is_complete),
    'lines', (
      select greatest(c.reltuples, 0)::bigint
      from pg_catalog.pg_class c
      where c.oid = 'public.battle_lines'::regclass
    )
  )
$$;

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
  where ev.id = p_event_id
$function$;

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
      '_id', coalesce(ev.id, ''),
      'name', coalesce(ev.name, ''),
      'slug', ev.slug,
      'date', ev.date,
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
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id and loc.is_complete
  where b.id = p_battle_id
$$;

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
      where ev.id = b.event_id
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
        'targetEventSlug', (select ev.slug from public.events ev where ev.id = r.target_event_id),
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
    where e.date is not null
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
    where m.tournament_id = p_tournament_id and lo.is_complete
    group by lo.id
  ) v
$$;
