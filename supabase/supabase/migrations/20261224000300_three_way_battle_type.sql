-- 1v1v1 (three-way) battles: three emcees, one winner. The enum value is
-- added on its own because Postgres will not use a new enum value in the
-- transaction that added it; battle_type_shape learns it in the next file.
alter type public.battle_type add value if not exists 'ONE_VS_ONE_VS_ONE' after 'ONE_VS_ONE';
