-- Verse lines an admin has hidden (`"hidden": true` on the line in
-- battles.verses) stay stored but never reach the public. They get no
-- battle_lines row, which keeps them out of every search, the lyric totals, the
-- sitemap, quotes and new annotations; web_battle_detail leaves them out itself.

create or replace function public.battles_sync_lines()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.verses is not distinct from old.verses then
    return new;
  end if;
  delete from public.battle_lines where battle_id = new.id;
  if new.verses is not null then
    insert into public.battle_lines (battle_id, line_id, uid, timestamp, round_number, speaker, text)
    select distinct on ((v ->> 'id')::int)
      new.id,
      (v ->> 'id')::int,
      v ->> 'uid',
      (v ->> 'timestamp')::double precision,
      (v ->> 'roundNumber')::int,
      coalesce(v ->> 'speaker', ''),
      coalesce(v ->> 'text', '')
    from jsonb_array_elements(new.verses) v
    where v ? 'id' and not v @> '{"hidden": true}';
  end if;

  -- Two statements, so the second sees words another save added meanwhile.
  insert into public.lyric_words (word)
  select distinct w
  from public.battle_lines bl
  cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text))) w
  where bl.battle_id = new.id
  order by 1
  on conflict (word) do nothing;

  delete from public.battle_lyric_words where battle_id = new.id;
  insert into public.battle_lyric_words (battle_id, word_ids)
  select new.id, array_agg(distinct lw.id order by lw.id)
  from public.battle_lines bl
  cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.speaker || ' ' || bl.text))) w
  join public.lyric_words lw on lw.word = w
  where bl.battle_id = new.id
  having count(*) > 0;
  return new;
end;
$$;

-- The line id is a fallback for a uid that is gone. A hidden line's id may
-- belong to another line by now, so a hidden uid finds nothing.
create or replace function public.web_find_line(p_battle_id text, p_line_id integer, p_line_uid text)
returns public.battle_lines
language sql
stable
security definer
set search_path = ''
as $$
  select bl.*
  from public.battle_lines bl
  where bl.battle_id = p_battle_id
    and (
      (nullif(trim(p_line_uid), '') is not null and bl.uid = trim(p_line_uid))
      or (
        bl.line_id = p_line_id
        and not exists (
          select 1
          from public.battles b
          where b.id = p_battle_id
            and b.verses @> jsonb_build_array(jsonb_build_object('uid', trim(p_line_uid), 'hidden', true))
        )
      )
    )
  order by (bl.uid is not distinct from trim(p_line_uid)) desc
  limit 1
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

create or replace function public.web_recent_battles(
  p_limit integer default 3,
  p_exclude_battle_id text default null,
  p_league_id text default null
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.web_battle_card(recent.id) order by recent.created_at desc), '[]'::jsonb)
  from (
    select b.id, b.created_at
    from public.battles b
    left join public.events ev on ev.id = b.event_id
    where b.status = 'PUBLISHED'
      and b.part_of is null
      and (b.verse is not null or exists (select 1 from public.battle_lines bl where bl.battle_id = b.id))
      and (p_exclude_battle_id is null or b.id <> p_exclude_battle_id)
      and (p_league_id is null or ev.league_id = p_league_id)
    order by b.created_at desc, b.id
    limit public.web_clamp(p_limit, 1, 50)
  ) recent
$$;
