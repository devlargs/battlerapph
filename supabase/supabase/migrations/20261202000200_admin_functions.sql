-- Functions the admin console calls that PostgREST alone cannot express.
-- SECURITY INVOKER like the battle functions: RLS decides who may write.

-- Replaces a battle's judging in one transaction, as the API's
-- updateBattleJudges did. p_judging is
--   [{ "judgeId": "emc_…" | "jdg_…" | null, "name": text, "content": text, "votedFor": [emcee ids] }]
-- An entry without a judgeId names a new judge, who is created (or the
-- existing judge with that name reused). Every vote must go to one of the
-- battle's emcees. Returns the stored judging array.
create function public.save_battle_judging(p_battle_id text, p_judging jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  is_promo boolean;
  emcee_ids text[];
  entry jsonb;
  judge_id text;
  judge_name text;
  voted text[];
  result jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(coalesce(p_judging, 'null'::jsonb)) is distinct from 'array' then
    raise exception 'battle_judging_invalid: judging must be an array';
  end if;

  select b.promo into is_promo from public.battles b where b.id = p_battle_id;
  if not found then
    raise exception 'battle_not_found: %', p_battle_id;
  end if;
  if is_promo then
    raise exception 'battle_judging_promo: promo battles cannot have judging';
  end if;

  select coalesce(array_agg(be.emcee_id), '{}') into emcee_ids
  from public.battle_emcees be where be.battle_id = p_battle_id;

  for entry in select value from jsonb_array_elements(p_judging) loop
    judge_id := nullif(trim(coalesce(entry ->> 'judgeId', '')), '');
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
    if exists (select 1 from unnest(voted) v where not v = any(emcee_ids)) then
      raise exception 'battle_judging_invalid: every vote must go to one of the battle emcees';
    end if;

    result := result || jsonb_build_array(jsonb_build_object(
      'judgeId', judge_id,
      'content', coalesce(entry ->> 'content', ''),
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

-- Image bookkeeping for the admin "Dev Stats" page: per collection, how many
-- rows there are, how many have a picture, and how many of those pictures
-- already live in Supabase Storage (the rest are legacy CDN URLs).
create function public.admin_dev_stats()
returns table (collection text, total bigint, with_image bigint, in_storage bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with images as (
    select 'emcees' as collection, image from public.emcees
    union all select 'battles', image from public.battles
    union all select 'events', image from public.events
    union all select 'leagues', image from public.leagues
    union all select 'locations', image from public.locations
    union all select 'reppins', image from public.reppins
    union all select 'founders', image from public.founders
    union all select 'users', image from public.profiles
  )
  select
    c.collection,
    count(i.collection),
    count(i.collection) filter (where nullif(i.image, '') is not null),
    count(i.collection) filter (where i.image like '%/storage/v1/object/public/%')
  from unnest(array['emcees', 'battles', 'events', 'leagues', 'locations', 'reppins', 'founders', 'users']) with ordinality as c(collection, ord)
  left join images i on i.collection = c.collection
  group by c.collection, c.ord
  order by c.ord
$$;

-- Functions are executable by PUBLIC by default; these are for signed-in admins.
revoke execute on function public.save_battle_judging(text, jsonb) from public, anon;
revoke execute on function public.admin_dev_stats() from public, anon;
grant execute on function public.save_battle_judging(text, jsonb) to authenticated, service_role;
grant execute on function public.admin_dev_stats() to authenticated, service_role;
