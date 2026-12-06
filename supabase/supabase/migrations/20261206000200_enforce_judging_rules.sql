-- save_battle_judging enforces the admin console's judging rules for every
-- caller: each judge writes a comment, votes for exactly as many different
-- emcees as the battle type has winners, is not one of the battlers, appears
-- once, and exists. Each rule raises its own stable `battle_judging_*` key.

create or replace function public.save_battle_judging(p_battle_id text, p_judging jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  is_promo boolean;
  b_type public.battle_type;
  needed int;
  emcee_ids text[];
  entry jsonb;
  judge_id text;
  judge_name text;
  content text;
  voted text[];
  seen text[] := '{}';
  result jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(coalesce(p_judging, 'null'::jsonb)) is distinct from 'array' then
    raise exception 'battle_judging_invalid: judging must be an array';
  end if;

  select b.promo, b.type into is_promo, b_type from public.battles b where b.id = p_battle_id;
  if not found then
    raise exception 'battle_not_found: %', p_battle_id;
  end if;
  if is_promo then
    raise exception 'battle_judging_promo: promo battles cannot have judging';
  end if;

  select s.winners into needed from public.battle_type_shape(b_type) s;

  select coalesce(array_agg(be.emcee_id), '{}') into emcee_ids
  from public.battle_emcees be where be.battle_id = p_battle_id;

  for entry in select value from jsonb_array_elements(p_judging) loop
    if jsonb_typeof(entry) is distinct from 'object' then
      raise exception 'battle_judging_invalid: every judging entry must be an object';
    end if;
    if jsonb_typeof(coalesce(entry -> 'votedFor', '[]'::jsonb)) is distinct from 'array' then
      raise exception 'battle_judging_invalid: votedFor must be an array';
    end if;

    judge_id := nullif(trim(coalesce(entry ->> 'judgeId', '')), '');
    content := coalesce(entry ->> 'content', '');
    voted := coalesce(array(select jsonb_array_elements_text(coalesce(entry -> 'votedFor', '[]'::jsonb))), '{}');

    if judge_id is null then
      judge_name := nullif(trim(coalesce(entry ->> 'name', '')), '');
      if judge_name is null then
        raise exception 'battle_judging_invalid: a new judge needs a name';
      end if;
      select j.id into judge_id from public.judges j where lower(j.name) = lower(judge_name) limit 1;
      if judge_id is null then
        insert into public.judges (name) values (judge_name) returning id into judge_id;
      end if;
    end if;

    if judge_id !~ '^(emc|jdg)_' then
      raise exception 'battle_judging_invalid: invalid judge id %', judge_id;
    end if;
    if not exists (select 1 from public.emcees e where e.id = judge_id)
       and not exists (select 1 from public.judges j where j.id = judge_id) then
      raise exception 'battle_judging_unknown_judge: no emcee or judge has id %', judge_id;
    end if;
    if judge_id = any(emcee_ids) then
      raise exception 'battle_judging_battler: % is one of the battle emcees', judge_id;
    end if;
    if judge_id = any(seen) then
      raise exception 'battle_judging_duplicate: % appears more than once', judge_id;
    end if;
    seen := seen || judge_id;

    -- Empty once tags, non-breaking spaces and whitespace are gone, so the
    -- editor's empty `<p></p>` counts as no comment.
    if regexp_replace(regexp_replace(content, '<[^>]*>', '', 'g'), '&nbsp;|\s', '', 'g') = '' then
      raise exception 'battle_judging_content: every judge needs a comment';
    end if;

    if exists (select 1 from unnest(voted) v where not v = any(emcee_ids)) then
      raise exception 'battle_judging_invalid: every vote must go to one of the battle emcees';
    end if;
    if cardinality(voted) <> needed
       or (select count(distinct v) from unnest(voted) v) <> cardinality(voted) then
      raise exception 'battle_judging_vote_count: % needs exactly % different % per judge',
        b_type, needed, case when needed = 1 then 'vote' else 'votes' end;
    end if;

    result := result || jsonb_build_array(jsonb_build_object(
      'judgeId', judge_id,
      'content', content,
      'votedFor', to_jsonb(voted)
    ));
  end loop;

  update public.battles set judging = result where id = p_battle_id;
  if not found then
    raise exception 'battle_not_found: %', p_battle_id;
  end if;

  return result;
end;
$$;
