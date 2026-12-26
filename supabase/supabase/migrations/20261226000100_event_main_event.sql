-- The main event of an event: a mark on one of its battles, at most one per
-- event. It is a column on battles rather than a battle id on events, because a
-- second foreign key between the two tables would make every existing
-- `event:events(...)` read ambiguous for PostgREST. Not to be confused with a
-- "main battle", which is part 1 of a battle uploaded in parts.

alter table public.battles add column is_main_event boolean not null default false;

create unique index battles_main_event_idx on public.battles (event_id) where is_main_event;

grant select (is_main_event) on public.battles to anon, authenticated;

-- A battle without an event, or a later part, is never a main event. Marking a
-- battle unmarks the event's previous one in the same statement.
create function public.battles_keep_one_main_event()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not new.is_main_event then
    return new;
  end if;
  if new.event_id is null or new.part_of is not null then
    new.is_main_event := false;
    return new;
  end if;
  update public.battles set is_main_event = false
  where event_id = new.event_id and is_main_event and id <> new.id;
  return new;
end;
$$;

create trigger battles_keep_one_main_event
  before insert or update of is_main_event, event_id, part_of on public.battles
  for each row execute function public.battles_keep_one_main_event();

-- save_battle also stores is_main_event.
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
  is_main boolean;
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
  -- A part shares its main battle's promo setting.
  if part_of_id is not null then
    select coalesce(b.promo, is_promo) into is_promo from public.battles b where b.id = part_of_id;
    is_promo := coalesce(is_promo, false);
  end if;
  -- Moving a battle to another event drops its main event mark unless it is sent.
  is_main := case
    when p_id is null or p_battle ? 'is_main_event' or (merged ->> 'event_id') is not distinct from existing.event_id
      then coalesce((merged ->> 'is_main_event')::boolean, false)
    else false
  end;
  select * into shape from public.battle_type_shape(battle_type);
  -- A battle in a bracket keeps the tournament's format.
  if p_id is not null and battle_type is distinct from existing.type
     and exists (select 1 from public.tournament_matches m where m.battle_id = p_id) then
    raise exception 'tournament_battle_type: a battle in a tournament bracket keeps the tournament''s format';
  end if;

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
      part_of, part_number, is_main_event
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
      part_no,
      is_main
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
      -- Promo battles have no judging, and each judge's vote count depends on
      -- the format, so becoming promo or changing format drops the judging.
      judging = case
        when is_promo and not existing.promo then '[]'::jsonb
        when battle_type is distinct from existing.type then '[]'::jsonb
        else existing.judging
      end,
      part_of = part_of_id,
      part_number = part_no,
      is_main_event = is_main
    where id = p_id
    returning * into result;
  end if;

  delete from public.battle_emcees where battle_id = result.id;
  insert into public.battle_emcees (battle_id, emcee_id, position, is_winner)
  select result.id, e, ord - 1, e = any(winners)
  from unnest(emcees) with ordinality as t(e, ord);

  -- A main battle's parts follow its promo setting (parts never have winners).
  update public.battles p set
    promo = result.promo,
    judging = case when result.promo then '[]'::jsonb else p.judging end
  where p.part_of = result.id and p.promo is distinct from result.promo;

  return result;
end;
$$;
