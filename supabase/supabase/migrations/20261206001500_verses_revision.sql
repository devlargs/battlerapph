-- Stale verse saves are rejected (issue #21).
--
-- save_battle_verses replaces a battle's lines, groups, rhyme tags and
-- references wholesale, so an editor holding an older copy overwrote newer
-- work without warning. battles.verses_revision counts verse saves; the
-- editor sends the revision it loaded and the save fails with
-- battle_verses_stale when another save landed in between. updated_at is not
-- used because the YouTube stats refresh and metadata edits also move it.

alter table public.battles add column verses_revision integer not null default 0;

-- battles uses column-level select grants (20261206000900).
grant select (verses_revision) on public.battles to anon, authenticated;

drop function public.save_battle_verses(text, jsonb, jsonb, jsonb, jsonb);

-- p_expected_revision null skips the check, so an admin build that predates
-- it keeps saving until it is redeployed. Returns the new revision.
create function public.save_battle_verses(
  p_battle_id text,
  p_verses jsonb,
  p_rhyme_tags jsonb default null,
  p_verse_groups jsonb default null,
  p_references jsonb default null,
  p_expected_revision integer default null
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_current integer;
  v_revision integer;
begin
  if jsonb_typeof(p_verses) is distinct from 'array' then
    raise exception 'battle_verses_invalid: verses must be an array';
  end if;

  -- Locks the row for the rest of the save; RLS hides it from non-admins.
  select verses_revision into v_current from public.battles where id = p_battle_id for update;
  if not found then
    raise exception 'battle_not_found: %', p_battle_id;
  end if;
  if p_expected_revision is not null and p_expected_revision <> v_current then
    raise exception 'battle_verses_stale: expected revision %, found %', p_expected_revision, v_current;
  end if;

  update public.battles set
    verses = p_verses,
    status = case when jsonb_array_length(p_verses) > 0 then 'IN_PROGRESS'::public.verse_status else 'EMPTY'::public.verse_status end,
    verses_revision = v_current + 1
  where id = p_battle_id
  returning verses_revision into v_revision;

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

  return v_revision;
end;
$$;

revoke execute on function public.save_battle_verses(text, jsonb, jsonb, jsonb, jsonb, integer) from public, anon;
grant execute on function public.save_battle_verses(text, jsonb, jsonb, jsonb, jsonb, integer) to authenticated, service_role;
