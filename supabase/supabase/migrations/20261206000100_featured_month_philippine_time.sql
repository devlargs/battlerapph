-- The featured battle of the month follows the Philippine calendar month
-- (Asia/Manila, UTC+8) instead of the database clock's UTC month.

create or replace function public.web_featured_battle(p_month_year text default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', f.id,
    'monthYear', f.month_year,
    'battle', public.web_battle_card(f.battle_id)
  )
  from public.featured_battles f
  where f.month_year = coalesce(
    nullif(trim(p_month_year), ''),
    to_char(now() at time zone 'Asia/Manila', 'YYYY-MM')
  )
$$;

grant execute on function public.web_featured_battle(text) to anon, authenticated, service_role;
