-- A random sample of emcee aliases for the home page ticker, drawn from the
-- whole roster so every emcee can appear.
create function public.web_random_emcees(p_limit integer default 24)
returns jsonb
language sql
volatile
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(sample.alias), '[]'::jsonb)
  from (
    select e.alias
    from public.emcees e
    where nullif(trim(e.alias), '') is not null
    order by random()
    limit public.web_clamp(p_limit, 1, 100)
  ) sample
$$;

revoke execute on function public.web_random_emcees(integer) from public;
grant execute on function public.web_random_emcees(integer) to anon, authenticated, service_role;
