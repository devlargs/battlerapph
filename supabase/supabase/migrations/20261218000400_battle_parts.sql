-- Battle parts: early FlipTop battles (2010-2011) were often uploaded as two
-- videos, "pt. 1" and "pt. 2". Each video stays its own row (transcript,
-- annotations, YouTube stats), and later parts point at the main battle
-- (part 1) through part_of / part_number. The event date is the source of
-- truth: a part must be in the same event as its main battle, and that event
-- must have a date. Rematches (same emcees, another event or date) are never
-- parts. The result lives on the main battle only; lists and counts show each
-- battle once with views totalled across its parts.

alter table public.battles
  add column if not exists part_of text references public.battles (id) on delete set null,
  add column if not exists part_number smallint check (part_number is null or part_number >= 2);

create unique index if not exists battles_part_idx on public.battles (part_of, part_number);

grant select (part_of, part_number) on public.battles to anon, authenticated;

-- Rules ---------------------------------------------------------------------------

create or replace function public.battles_check_part()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  main_part_of text;
  main_event_id text;
begin
  if tg_op = 'UPDATE'
    and new.event_id is distinct from old.event_id
    and exists (select 1 from public.battles p where p.part_of = new.id)
  then
    raise exception 'battle_part_main_moved: unlink this battle''s parts before moving it to another event';
  end if;

  if new.part_of is null and new.part_number is null then
    return new;
  end if;
  if new.part_of is null or new.part_number is null then
    raise exception 'battle_part_number: a part needs both the battle it belongs to and a part number of 2 or more';
  end if;
  if new.part_of = new.id then
    raise exception 'battle_part_self: a battle cannot be a part of itself';
  end if;

  select b.part_of, b.event_id into main_part_of, main_event_id from public.battles b where b.id = new.part_of;
  if not found then
    raise exception 'battle_part_not_found: %', new.part_of;
  end if;
  if main_part_of is not null or exists (select 1 from public.battles p where p.part_of = new.id) then
    raise exception 'battle_part_chain: a part must belong to a main battle, and a main battle cannot be a part';
  end if;
  if new.event_id is null or new.event_id is distinct from main_event_id then
    raise exception 'battle_part_event: a part must be in the same event, on the same date, as its main battle';
  end if;
  if (select ev.date from public.events ev where ev.id = new.event_id) is null then
    raise exception 'battle_part_event_date: parts need an event with a date';
  end if;
  if exists (select 1 from public.battle_emcees be where be.battle_id = new.id and be.is_winner) then
    raise exception 'battle_part_winners: the result belongs on the main battle; a part cannot have winners';
  end if;
  return new;
end;
$$;

drop trigger if exists battles_check_part on public.battles;
create trigger battles_check_part
  before insert or update of part_of, part_number, event_id on public.battles
  for each row execute function public.battles_check_part();

create or replace function public.battle_emcees_check_part()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_winner and exists (
    select 1 from public.battles b where b.id = new.battle_id and b.part_of is not null
  ) then
    raise exception 'battle_part_winners: the result belongs on the main battle; a part cannot have winners';
  end if;
  return new;
end;
$$;

drop trigger if exists battle_emcees_check_part on public.battle_emcees;
create trigger battle_emcees_check_part
  before insert or update of is_winner, battle_id on public.battle_emcees
  for each row execute function public.battle_emcees_check_part();

-- Records ------------------------------------------------------------------------

create or replace view public.battle_records
with (security_invoker = true)
as
select
  be.emcee_id as participant_id,
  b.id as battle_id,
  e.league_id,
  b.type as battle_type,
  be.is_winner as winner,
  b.created_at
from public.battle_emcees be
join public.battles b on b.id = be.battle_id
left join public.events e on e.id = b.event_id
where not b.promo
  and b.part_of is null
  and exists (select 1 from public.battle_emcees w where w.battle_id = b.id and w.is_winner);

-- Saving -------------------------------------------------------------------------

create or replace function public.save_battle(p_id text, p_battle jsonb, p_emcee_ids text[], p_winner_ids text[])
returns public.battles
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing public.battles;
  merged jsonb;
  result public.battles;
  battle_type public.battle_type;
  is_promo boolean;
  part_of_id text;
  part_no smallint;
  shape record;
  winners text[] := coalesce(p_winner_ids, '{}');
  emcees text[] := coalesce(p_emcee_ids, '{}');
begin
  if not public.is_admin() then
    raise exception 'forbidden: admins only' using errcode = '42501';
  end if;

  if p_id is not null then
    select * into existing from public.battles where id = p_id;
    if not found then
      raise exception 'battle_not_found: %', p_id;
    end if;
    merged := to_jsonb(existing) || coalesce(p_battle, '{}'::jsonb);
  else
    merged := coalesce(p_battle, '{}'::jsonb);
  end if;

  if nullif(trim(merged ->> 'name'), '') is null then
    raise exception 'battle_name_required: a battle needs a name';
  end if;
  if exists (
    select 1 from public.battles
    where lower(trim(name)) = lower(trim(merged ->> 'name')) and id is distinct from p_id
  ) then
    raise exception 'battle_name_taken: % already exists', merged ->> 'name';
  end if;

  battle_type := (merged ->> 'type')::public.battle_type;
  is_promo := coalesce((merged ->> 'promo')::boolean, false);
  part_of_id := nullif(trim(coalesce(merged ->> 'part_of', '')), '');
  part_no := case when part_of_id is null then null else (merged ->> 'part_number')::smallint end;
  select * into shape from public.battle_type_shape(battle_type);

  if cardinality(emcees) <> shape.participants then
    raise exception 'battle_emcee_count: % needs exactly % emcees', battle_type, shape.participants;
  end if;
  if (select count(distinct e) from unnest(emcees) e) <> cardinality(emcees) then
    raise exception 'battle_emcee_duplicate: an emcee appears twice';
  end if;
  if part_of_id is not null and cardinality(winners) > 0 then
    raise exception 'battle_part_winners: the result belongs on the main battle; a part cannot have winners';
  end if;
  if is_promo and cardinality(winners) > 0 then
    raise exception 'battle_promo_winners: promo battles cannot have winners';
  end if;
  if not is_promo and part_of_id is null and cardinality(winners) <> shape.winners then
    raise exception 'battle_winner_count: % needs exactly % winners', battle_type, shape.winners;
  end if;
  if exists (select 1 from unnest(winners) w where not w = any(emcees)) then
    raise exception 'battle_winner_not_emcee: every winner must be one of the emcees';
  end if;
  if coalesce(jsonb_array_length(merged -> 'youtube_video_urls'), 0) = 0 then
    raise exception 'battle_youtube_required: a battle needs at least one YouTube video';
  end if;
  if exists (
    select 1 from jsonb_array_elements_text(merged -> 'youtube_video_urls') u
    where u !~ '^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}'
  ) then
    raise exception 'battle_youtube_invalid: use https://www.youtube.com/watch?v=… links';
  end if;

  if p_id is null then
    insert into public.battles (
      id, name, type, promo, event_id, youtube_video_urls, youtube_views, youtube_likes,
      youtube_stats_updated_at, image, image_blur_hash, hashtags, verse, status, is_complete, verse_is_complete,
      part_of, part_number
    )
    values (
      coalesce(merged ->> 'id', public.prefixed_id('btl')),
      trim(merged ->> 'name'),
      battle_type,
      is_promo,
      merged ->> 'event_id',
      array(select jsonb_array_elements_text(merged -> 'youtube_video_urls')),
      coalesce((merged ->> 'youtube_views')::bigint, 0),
      coalesce((merged ->> 'youtube_likes')::bigint, 0),
      (merged ->> 'youtube_stats_updated_at')::timestamptz,
      merged ->> 'image',
      merged ->> 'image_blur_hash',
      coalesce(array(select jsonb_array_elements_text(merged -> 'hashtags')), '{}'),
      merged ->> 'verse',
      coalesce((merged ->> 'status')::public.verse_status, 'EMPTY'),
      coalesce((merged ->> 'is_complete')::boolean, false),
      coalesce((merged ->> 'verse_is_complete')::boolean, false),
      part_of_id,
      part_no
    )
    returning * into result;
  else
    -- Participants go first so a battle that becomes a part has no old winners left.
    delete from public.battle_emcees where battle_id = p_id;
    update public.battles set
      name = trim(merged ->> 'name'),
      type = battle_type,
      promo = is_promo,
      event_id = merged ->> 'event_id',
      youtube_video_urls = array(select jsonb_array_elements_text(merged -> 'youtube_video_urls')),
      youtube_id = case
        when merged -> 'youtube_video_urls' is distinct from to_jsonb(existing.youtube_video_urls) then null
        else existing.youtube_id
      end,
      youtube_views = coalesce((merged ->> 'youtube_views')::bigint, 0),
      youtube_likes = coalesce((merged ->> 'youtube_likes')::bigint, 0),
      youtube_stats_updated_at = (merged ->> 'youtube_stats_updated_at')::timestamptz,
      image = merged ->> 'image',
      image_blur_hash = merged ->> 'image_blur_hash',
      hashtags = coalesce(array(select jsonb_array_elements_text(merged -> 'hashtags')), '{}'),
      verse = merged ->> 'verse',
      status = coalesce((merged ->> 'status')::public.verse_status, existing.status),
      is_complete = coalesce((merged ->> 'is_complete')::boolean, existing.is_complete),
      verse_is_complete = coalesce((merged ->> 'verse_is_complete')::boolean, existing.verse_is_complete),
      part_of = part_of_id,
      part_number = part_no
    where id = p_id
    returning * into result;
  end if;

  delete from public.battle_emcees where battle_id = result.id;
  insert into public.battle_emcees (battle_id, emcee_id, position, is_winner)
  select result.id, e, ord - 1, e = any(winners)
  from unnest(emcees) with ordinality as t(e, ord);

  return result;
end;
$$;

-- Site reads ---------------------------------------------------------------------

-- The battle's whole group (the main battle and its parts), keyed by the main id.
create or replace function public.web_battle_group_views(p_main_id text)
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(sum(g.youtube_views), 0)::bigint
  from public.battles g
  where g.id = p_main_id or g.part_of = p_main_id
$$;
grant execute on function public.web_battle_group_views(text) to anon, authenticated, service_role;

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
  left join public.locations loc on loc.id = ev.location_id
  where b.id = p_battle_id
$$;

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

create or replace function public.web_emcee_battles(p_emcee_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.web_battle_card(b.id) order by ev.date desc nulls last, b.name), '[]'::jsonb)
  from public.battles b
  left join public.events ev on ev.id = b.event_id
  where b.part_of is null
    and exists (select 1 from public.battle_emcees be where be.battle_id = b.id and be.emcee_id = p_emcee_id)
$$;

create or replace function public.web_event_battles(p_event_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.web_battle_card(b.id) order by b.name), '[]'::jsonb)
  from public.battles b
  where b.event_id = p_event_id
    and b.part_of is null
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
      and (b.verse is not null or coalesce(jsonb_array_length(b.verses), 0) > 0)
      and (p_exclude_battle_id is null or b.id <> p_exclude_battle_id)
      and (p_league_id is null or ev.league_id = p_league_id)
    order by b.created_at desc, b.id
    limit public.web_clamp(p_limit, 1, 50)
  ) recent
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
    'locations', (select count(*) from public.locations)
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
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern,
      array(select m[1] from regexp_matches(lower(coalesce(p_query, '')), '([[:alnum:]]+)', 'g') as m) as words
  ),
  word_ids as materialized (
    select qw.word, array(
      select lw.id from public.lyric_words lw
      where lw.word >= qw.word collate "C" and lw.word < (qw.word || chr(1114111)) collate "C"
    ) as ids
    from q, unnest(q.words) as qw(word)
    where char_length(q.text) >= 3
  ),
  -- A lyric match in a part counts for its main battle.
  verse_hits as (
    select coalesce(hb.part_of, hb.id) as battle_id
    from (
      select x.battle_id
      from word_ids wi
      cross join lateral (
        select blw.battle_id from public.battle_lyric_words blw where blw.word_ids && wi.ids
      ) x
      group by x.battle_id
      having count(*) = (select count(*) from word_ids)
    ) hit
    join public.battles hb on hb.id = hit.battle_id
  ),
  scored as (
    select
      b.id,
      b.name,
      public.web_battle_group_views(b.id) as youtube_views,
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
    where b.part_of is null
      and (p_league_id is null or ev.league_id = p_league_id)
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
      left join lateral (
        select
          count(*) filter (where r.winner) as wins,
          count(*) filter (where not r.winner) as losses
        from public.battle_records r
        where r.participant_id = be.emcee_id and r.battle_type = 'ONE_VS_ONE'
      ) rec on true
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

-- Backfill: link the early split uploads. A row named "<battle> pt. N" (or
-- "pt.N" / "part N") with N >= 2 becomes part N of the "<battle> pt. 1" row
-- with the same base name, event (which must have a date) and emcees.
with named as (
  select
    b.id,
    b.event_id,
    lower(trim(regexp_replace(b.name, '\s+(pt\.?|part)\s*\d+\s*$', '', 'i'))) as base,
    ((regexp_match(b.name, '\s(?:pt\.?|part)\s*(\d+)\s*$', 'i'))[1])::int as n,
    (select array_agg(be.emcee_id order by be.emcee_id) from public.battle_emcees be where be.battle_id = b.id) as emcees
  from public.battles b
  join public.events ev on ev.id = b.event_id
  where ev.date is not null
    and b.part_of is null
    and b.name ~* '\s(pt\.?|part)\s*\d+\s*$'
)
update public.battles b
set part_of = m.id, part_number = p.n
from named p
join named m on m.n = 1 and m.base = p.base and m.event_id = p.event_id and m.emcees = p.emcees
where b.id = p.id
  and p.n >= 2
  and not exists (select 1 from public.battle_emcees w where w.battle_id = p.id and w.is_winner);
