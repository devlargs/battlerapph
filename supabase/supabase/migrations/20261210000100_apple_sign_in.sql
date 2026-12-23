-- Sign in with Apple: an Apple account is recorded as APPLE in signed_in_via.
--
-- 1. The enum gets an APPLE value. Adding a value changes no existing row.
-- 2. handle_new_user maps the apple provider to APPLE. Everything else about the
--    profile is unchanged: the role is always `user`, and the name comes from
--    Apple's metadata when Apple supplies one.

alter type public.signed_in_via add value if not exists 'APPLE';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  full_name text := nullif(trim(coalesce(meta ->> 'full_name', meta ->> 'name', '')), '');
  provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
begin
  insert into public.profiles (id, email, username, first_name, last_name, image, signed_in_via)
  values (
    new.id,
    lower(new.email),
    public.generate_username(new.email),
    coalesce(nullif(meta ->> 'first_name', ''), nullif(meta ->> 'given_name', ''), split_part(full_name, ' ', 1)),
    coalesce(
      nullif(meta ->> 'last_name', ''),
      nullif(meta ->> 'family_name', ''),
      nullif(substr(full_name, length(split_part(full_name, ' ', 1)) + 2), '')
    ),
    coalesce(meta ->> 'avatar_url', meta ->> 'picture'),
    case provider
      when 'google' then 'GOOGLE'::public.signed_in_via
      when 'apple' then 'APPLE'::public.signed_in_via
      when 'facebook' then 'FACEBOOK'::public.signed_in_via
      else 'DEFAULT'::public.signed_in_via
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
