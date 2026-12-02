-- Writes that must land together, and the stats the API computed in Node.
-- Every function here is SECURITY INVOKER: RLS decides who may write, so an
-- admin check lives in the policies, not repeated in each function.

-- How many emcees and winners each battle type has.
create function public.battle_type_shape(t public.battle_type, out participants int, out winners int)
language sql
immutable
set search_path = ''
as $$
  select
    case t when 'ONE_VS_ONE' then 2 when 'TWO_VS_TWO' then 4 when 'THREE_VS_THREE' then 6 when 'FIVE_VS_FIVE' then 10 when 'ROYAL_RUMBLE' then 5 end,
    case t when 'ONE_VS_ONE' then 1 when 'TWO_VS_TWO' then 2 when 'THREE_VS_THREE' then 3 when 'FIVE_VS_FIVE' then 5 when 'ROYAL_RUMBLE' then 1 end
$$;

-- Creates (p_id null) or updates a battle with its participants and winners in
-- one transaction. p_battle carries the battle columns by their snake_case
-- names; a key that is absent on update leaves that column alone. Errors start
-- with a stable `battle_*` key the admin console maps to a sentence.
create function public.save_battle(p_id text, p_battle jsonb, p_emcee_ids text[], p_winner_ids text[])
returns public.battles
language plpgsql
security invoker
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

-- Replaces a battle's verse lines and, when the matching argument is not
-- null, its rhyme tags, verse groups and references, in one transaction.
-- A null argument leaves that part alone; an empty array clears it.
-- The admin console normalises everything (uids, trimming, range checks)
-- before calling; this only stores it.
create function public.save_battle_verses(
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
    rhyme_tags = case when p_rhyme_tags is null then rhyme_tags else nullif(p_rhyme_tags, '[]'::jsonb) end,
    status = case when jsonb_array_length(p_verses) > 0 then 'IN_PROGRESS'::public.verse_status else 'EMPTY'::public.verse_status end
  where id = p_battle_id;
  if not found then
    raise exception 'battle_not_found: %', p_battle_id;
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

create function public.set_emcee_links(p_emcee_id text, p_reppin_ids text[], p_technique_ids text[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_reppin_ids is not null then
    delete from public.emcee_reppins where emcee_id = p_emcee_id;
    insert into public.emcee_reppins (emcee_id, reppin_id, position)
    select p_emcee_id, r, ord - 1 from unnest(p_reppin_ids) with ordinality as t(r, ord)
    on conflict do nothing;
  end if;
  if p_technique_ids is not null then
    delete from public.emcee_techniques where emcee_id = p_emcee_id;
    insert into public.emcee_techniques (emcee_id, technique_id, position)
    select p_emcee_id, t, ord - 1 from unnest(p_technique_ids) with ordinality as x(t, ord)
    on conflict do nothing;
  end if;
end;
$$;

create function public.set_league_founders(p_league_id text, p_founder_ids text[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.league_founders where league_id = p_league_id;
  insert into public.league_founders (league_id, founder_id, position)
  select p_league_id, f, ord - 1 from unnest(coalesce(p_founder_ids, '{}')) with ordinality as t(f, ord)
  on conflict do nothing;
end;
$$;

-- Win/loss records ------------------------------------------------------------

create function public.record_stats(wins bigint, total bigint)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'wins', wins,
    'losses', total - wins,
    'total', total,
    'winRate', case when total > 0 then round(wins::numeric * 100 / total)::int else 0 end
  )
$$;

-- Overall wins, losses and win rate for many emcees at once (lists, cards).
create function public.emcee_records(p_emcee_ids text[])
returns table (emcee_id text, wins bigint, losses bigint, total bigint, win_rate integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    e.id,
    count(*) filter (where r.winner),
    count(r.participant_id) - count(*) filter (where r.winner),
    count(r.participant_id),
    case when count(r.participant_id) > 0
      then round(count(*) filter (where r.winner)::numeric * 100 / count(r.participant_id))::int
      else 0 end
  from unnest(p_emcee_ids) as e(id)
  left join public.battle_records r on r.participant_id = e.id
  group by e.id
$$;

-- The API's emceeStats shape: { overall, byLeague: [{ leagueId, leagueName,
-- stats: { <type>: stats } }], byType: { <type>: stats } }, where stats is
-- { wins, losses, total, winRate }. p_league_id / p_type narrow it the way
-- emceeLeagueStats and emceeTypeStats did.
create function public.emcee_stats(p_emcee_id text, p_league_id text default null, p_type public.battle_type default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with records as (
    select * from public.battle_records
    where participant_id = p_emcee_id
      and (p_league_id is null or league_id = p_league_id)
      and (p_type is null or battle_type = p_type)
  ),
  types as (
    select t from unnest(enum_range(null::public.battle_type)) t
    where p_type is null or t = p_type
  ),
  league_ids as (
    select distinct league_id from records
  )
  select jsonb_build_object(
    'overall', (select public.record_stats(count(*) filter (where winner), count(*)) from records),
    'byType', (
      select coalesce(jsonb_object_agg(t, (
        select public.record_stats(count(*) filter (where winner), count(*)) from records r where r.battle_type = t
      )), '{}'::jsonb)
      from types
    ),
    'byLeague', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'leagueId', li.league_id,
        'leagueName', coalesce(l.name, 'Unknown League'),
        'stats', (
          select coalesce(jsonb_object_agg(t, (
            select public.record_stats(count(*) filter (where winner), count(*))
            from records r where r.battle_type = t and r.league_id is not distinct from li.league_id
          )), '{}'::jsonb)
          from types
        )
      ) order by l.name), '[]'::jsonb)
      from league_ids li
      left join public.leagues l on l.id = li.league_id
    )
  )
$$;

grant execute on function public.save_battle(text, jsonb, text[], text[]) to authenticated, service_role;
grant execute on function public.save_battle_verses(text, jsonb, jsonb, jsonb, jsonb) to authenticated, service_role;
grant execute on function public.set_emcee_links(text, text[], text[]) to authenticated, service_role;
grant execute on function public.set_league_founders(text, text[]) to authenticated, service_role;
grant execute on function public.emcee_records(text[]) to anon, authenticated, service_role;
grant execute on function public.emcee_stats(text, text, public.battle_type) to anon, authenticated, service_role;
revoke execute on function public.save_battle(text, jsonb, text[], text[]) from anon;
revoke execute on function public.save_battle_verses(text, jsonb, jsonb, jsonb, jsonb) from anon;
revoke execute on function public.set_emcee_links(text, text[], text[]) from anon;
revoke execute on function public.set_league_founders(text, text[]) from anon;

-- Storage ------------------------------------------------------------------------
-- `images`: every entity picture, keyed `<entity>/<file>` (battle/, emcee/,
-- event/, league/, location/, reppin/, founder/, creator/). Public to read,
-- admins write. `avatars`: user pictures keyed `<user id>/<file>`; the owner
-- writes their own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('images', 'images', true, 10485760, array['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'image/avif']),
  ('avatars', 'avatars', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "images: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'images' and public.is_admin());
create policy "images: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'images' and public.is_admin())
  with check (bucket_id = 'images' and public.is_admin());
create policy "images: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'images' and public.is_admin());

create policy "avatars: owner insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: owner update" on storage.objects
  for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: owner delete" on storage.objects
  for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
