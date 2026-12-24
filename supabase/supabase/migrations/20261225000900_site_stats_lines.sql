-- web_site_stats also returns about how many lyric lines are transcribed.
-- The planner's row estimate is used because counting battle_lines takes
-- seconds; it is 0 until the table has been analyzed.

create or replace function public.web_site_stats()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'battles', (select count(*) from public.battles where part_of is null),
    'emcees', (select count(*) from public.emcees),
    'events', (select count(*) from public.events),
    'leagues', (select count(*) from public.leagues),
    'locations', (select count(*) from public.locations),
    'lines', (
      select greatest(c.reltuples, 0)::bigint
      from pg_catalog.pg_class c
      where c.oid = 'public.battle_lines'::regclass
    )
  )
$$;
