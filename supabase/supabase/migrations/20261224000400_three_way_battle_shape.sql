-- How many emcees and winners each battle type has, now with 1v1v1.
create or replace function public.battle_type_shape(t public.battle_type, out participants int, out winners int)
language sql
immutable
set search_path = ''
as $$
  select
    case t when 'ONE_VS_ONE' then 2 when 'ONE_VS_ONE_VS_ONE' then 3 when 'TWO_VS_TWO' then 4 when 'THREE_VS_THREE' then 6 when 'FIVE_VS_FIVE' then 10 when 'ROYAL_RUMBLE' then 5 end,
    case t when 'ONE_VS_ONE' then 1 when 'ONE_VS_ONE_VS_ONE' then 1 when 'TWO_VS_TWO' then 2 when 'THREE_VS_THREE' then 3 when 'FIVE_VS_FIVE' then 5 when 'ROYAL_RUMBLE' then 1 end
$$;
