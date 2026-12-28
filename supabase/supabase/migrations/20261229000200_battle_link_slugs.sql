-- web_battle_detail also returns the slugs of the emcees, leagues and events its
-- lines highlight, and of judges who are emcees, so the website links to them
-- by name instead of by id. Otherwise unchanged.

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
      join public.locations loc on loc.id = ev.location_id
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
