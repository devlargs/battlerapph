-- Admin Emcees "Views" and "Most viewed": an emcee's total YouTube views as a
-- PostgREST computed column (select `total_views:emcee_total_views`, order by
-- `emcee_total_views`). Every battle counts, promos included; a battle
-- uploaded in parts counts every part once, the same total the website shows.

create or replace function public.emcee_total_views(e public.emcees)
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(sum(g.youtube_views), 0)::bigint
  from public.battles g
  where g.id in (
    select coalesce(b.part_of, b.id)
    from public.battle_emcees be
    join public.battles b on b.id = be.battle_id
    where be.emcee_id = e.id
    union
    select p.id
    from public.battle_emcees be
    join public.battles b on b.id = be.battle_id
    join public.battles p on p.part_of = coalesce(b.part_of, b.id)
    where be.emcee_id = e.id
  )
$$;

grant execute on function public.emcee_total_views(public.emcees) to anon, authenticated;
