-- Admin Emcees "Most battles": an emcee's number of battles as a PostgREST
-- computed column (select `battle_count:emcee_battle_count`, order by
-- `emcee_battle_count`). Every battle counts, promos included; a battle
-- uploaded in parts counts once (its main battle), the same number the
-- profile shows.

create or replace function public.emcee_battle_count(e public.emcees)
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select count(distinct coalesce(b.part_of, b.id))::integer
  from public.battle_emcees be
  join public.battles b on b.id = be.battle_id
  where be.emcee_id = e.id
$$;

grant execute on function public.emcee_battle_count(public.emcees) to anon, authenticated;
