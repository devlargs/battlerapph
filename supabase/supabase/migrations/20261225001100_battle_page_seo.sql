-- Battle page search and sharing (issue #40): whether a video has YouTube's
-- 1280x720 thumbnail, each emcee's most viewed other battles, a sitemap that
-- lists only transcribed battles, and two transcripts whose placeholder
-- speakers are plainly the emcees.

alter table public.battles add column if not exists youtube_hd_thumbnail boolean;
comment on column public.battles.youtube_hd_thumbnail is
  'Whether the first video has a 1280x720 maxresdefault.jpg; null when never checked.';

grant select (youtube_hd_thumbnail) on public.battles to anon, authenticated;

create or replace function public.clear_battle_video_details()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.youtube_video_urls[1] is distinct from old.youtube_video_urls[1] then
    new.youtube_published_at := null;
    new.youtube_duration_seconds := null;
    new.youtube_hd_thumbnail := null;
  end if;
  return new;
end;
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

-- One entry per emcee of the battle, in battle order, with their most viewed
-- other battles. Light rows: the page lists them as plain links.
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
      left join public.events ev on ev.id = b.event_id
      where other.emcee_id = be.emcee_id
        and b.part_of is null
        and b.id <> coalesce(main.part_of, main.id)
      order by views desc, b.id
      limit public.web_clamp(p_limit, 1, 12)
    ) o
  ) others
  where main.id = p_battle_id
$$;

revoke all on function public.web_battle_emcee_battles(text, integer) from public;
grant execute on function public.web_battle_emcee_battles(text, integer) to anon, authenticated, service_role;

-- Security definer: whether a battle has lines is not readable by clients.
-- It returns handles and dates only.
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
        when exists (select 1 from public.battle_lines bl where bl.battle_id = b.id) then true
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

-- Shehyee vs Sinio and BLKD vs Tipsy D: each verse names its speaker in the
-- lyrics. The time limit keeps the judges' comments after BLKD vs Tipsy D out.
with fixes (slug, placeholder, alias, before_seconds) as (
  values
    ('shehyee-vs-sinio', 'SPEAKER 10', 'Shehyee', 2500),
    ('shehyee-vs-sinio', 'SPEAKER 12', 'Sinio', 2500),
    ('blkd-vs-tipsy-d', 'SPEAKER 05', 'BLKD', 1408),
    ('blkd-vs-tipsy-d', 'SPEAKER 02', 'Tipsy D', 1408)
)
update public.battles b
set
  verses = (
    select jsonb_agg(
      case when f.alias is null then l.line else jsonb_set(l.line, '{speaker}', to_jsonb(f.alias)) end
      order by l.ord
    )
    from jsonb_array_elements(b.verses) with ordinality as l(line, ord)
    left join fixes f
      on f.slug = b.slug
      and f.placeholder = l.line ->> 'speaker'
      and (l.line ->> 'timestamp')::double precision < f.before_seconds
  ),
  verses_revision = b.verses_revision + 1
where b.slug in (select slug from fixes)
  and jsonb_array_length(b.verses) > 0;
