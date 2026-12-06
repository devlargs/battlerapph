-- Lyrics are not bulk-readable through the API (issue #12).
--
-- A battle's lyric columns are large (tens of KB a row) and battle_lines holds
-- every lyric line, so a plain table read with the anon key returned megabytes
-- per request. Clients now get lyrics only through functions that return one
-- battle, or a bounded page of lines, per call:
--   * the site's web_* functions, which run as their owner;
--   * admin_battle_texts, for admins, at most 100 battles a call.
-- Every other battle column stays readable by anyone.

-- battles: column-level select for clients, without the lyric columns. A
-- column added later is not readable by anon/authenticated until granted here.
revoke select on public.battles from anon, authenticated;

do $$
declare
  cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position)
  into cols
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'battles'
    and column_name not in ('verses', 'rhyme_tags', 'verse', 'verse_clean');
  execute format('grant select (%s) on public.battles to anon, authenticated', cols);
end;
$$;

-- battle_lines: no direct client access at all. Only the verse sync trigger
-- writes it and only definer functions read it.
drop policy if exists "battle_lines: public read" on public.battle_lines;
revoke all on public.battle_lines from anon, authenticated;

-- The site's lyric readers keep working for anon by running as their owner.
-- Each already pins search_path = '', reads only public content and returns
-- one battle or a clamped page.
alter function public.web_battle_detail(text) security definer;
alter function public.web_recent_battles(integer, text, text) security definer;
alter function public.web_search_battles(text, text, text, text, text, integer, integer) security definer;
alter function public.web_search_lines(text, text, integer, integer) security definer;
alter function public.web_omnisearch(text) security definer;
alter function public.web_find_line(text, integer, text) security definer;

-- Admins read lyric columns through here (verse editor, battle list, feedback
-- review).
create function public.admin_battle_texts(p_ids text[])
returns table (id text, verse text, verses jsonb, rhyme_tags jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden: admins only' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_ids), 0) > 100 then
    raise exception 'battle_texts_too_many: at most 100 battles per call';
  end if;
  return query
    select b.id, b.verse, b.verses, b.rhyme_tags
    from public.battles b
    where b.id = any(coalesce(p_ids, '{}'));
end;
$$;

revoke execute on function public.admin_battle_texts(text[]) from public, anon;
grant execute on function public.admin_battle_texts(text[]) to authenticated, service_role;

-- save_battle reads and returns whole battle rows, so it runs as its owner.
-- RLS used to limit it to admins; the explicit check below does that now.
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
  select * into shape from public.battle_type_shape(battle_type);

  if cardinality(emcees) <> shape.participants then
    raise exception 'battle_emcee_count: % needs exactly % emcees', battle_type, shape.participants;
  end if;
  if (select count(distinct e) from unnest(emcees) e) <> cardinality(emcees) then
    raise exception 'battle_emcee_duplicate: an emcee appears twice';
  end if;
  if is_promo and cardinality(winners) > 0 then
    raise exception 'battle_promo_winners: promo battles cannot have winners';
  end if;
  if not is_promo and cardinality(winners) <> shape.winners then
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
      youtube_stats_updated_at, image, image_blur_hash, hashtags, verse, status, is_complete, verse_is_complete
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
      coalesce((merged ->> 'verse_is_complete')::boolean, false)
    )
    returning * into result;
  else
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
      verse_is_complete = coalesce((merged ->> 'verse_is_complete')::boolean, existing.verse_is_complete)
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

-- save_battle_verses read rhyme_tags to keep it when none were given, which
-- now needs a select grant admins no longer have. Only write it when given.
create or replace function public.save_battle_verses(
  p_battle_id text,
  p_verses jsonb,
  p_rhyme_tags jsonb default null,
  p_verse_groups jsonb default null,
  p_references jsonb default null
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(p_verses) is distinct from 'array' then
    raise exception 'battle_verses_invalid: verses must be an array';
  end if;

  update public.battles set
    verses = p_verses,
    status = case when jsonb_array_length(p_verses) > 0 then 'IN_PROGRESS'::public.verse_status else 'EMPTY'::public.verse_status end
  where id = p_battle_id;
  if not found then
    raise exception 'battle_not_found: %', p_battle_id;
  end if;

  if p_rhyme_tags is not null then
    update public.battles set rhyme_tags = nullif(p_rhyme_tags, '[]'::jsonb) where id = p_battle_id;
  end if;

  if p_verse_groups is not null then
    delete from public.verse_groups where battle_id = p_battle_id;
    insert into public.verse_groups (
      id, battle_id, round_number, speaker, start_line_id, end_line_id, start_line_uid, end_line_uid,
      label, explanation, techniques
    )
    select
      coalesce(nullif(g ->> 'id', ''), public.prefixed_id('vgr')),
      p_battle_id,
      (g ->> 'roundNumber')::int,
      g ->> 'speaker',
      (g ->> 'startLineId')::int,
      (g ->> 'endLineId')::int,
      g ->> 'startLineUid',
      g ->> 'endLineUid',
      g ->> 'label',
      g ->> 'explanation',
      coalesce(array(select jsonb_array_elements_text(g -> 'techniques')), '{}')
    from jsonb_array_elements(p_verse_groups) g;
  end if;

  if p_references is not null then
    delete from public.verse_references where source_battle_id = p_battle_id;
    insert into public.verse_references (
      id, source_battle_id, scope, kind, line_id, line_uid, verse_group_id, start_index, end_index,
      target_line_id, target_line_uid, target_verse_group_id, target_emcee_id, target_league_id,
      target_battle_id, target_event_id, external_label, external_url
    )
    select
      coalesce(nullif(r ->> 'id', ''), public.prefixed_id('vrf')),
      p_battle_id,
      (r ->> 'scope')::public.verse_reference_scope,
      (r ->> 'kind')::public.verse_reference_kind,
      (r ->> 'lineId')::int,
      r ->> 'lineUid',
      r ->> 'verseGroupId',
      (r ->> 'start')::int,
      (r ->> 'end')::int,
      (r ->> 'targetLineId')::int,
      r ->> 'targetLineUid',
      r ->> 'targetVerseGroupId',
      r ->> 'targetEmceeId',
      r ->> 'targetLeagueId',
      r ->> 'targetBattleId',
      r ->> 'targetEventId',
      r ->> 'externalLabel',
      r ->> 'externalUrl'
    from jsonb_array_elements(p_references) r;
  end if;

  return true;
end;
$$;
