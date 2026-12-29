-- Admin Emcees "Accolades" sort and "Most accolades": how many accolades an
-- emcee has, as a PostgREST computed column (order by `emcee_accolade_count`).
-- Every accolade counts as one.

create or replace function public.emcee_accolade_count(e public.emcees)
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(cardinality(e.accolades), 0)
$$;

grant execute on function public.emcee_accolade_count(public.emcees) to anon, authenticated;
