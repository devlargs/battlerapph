-- Blocking abusive accounts (openspec change block-users): ends every session,
-- refuses new sign-ins, and refuses requests made with an older access token.

alter table public.profiles add column blocked_at timestamptz;

comment on column public.profiles.blocked_at is
  'When an admin blocked the account; null when it is not blocked. Written only by set_user_blocked.';

-- Security invoker on purpose: inside set_user_blocked the current role is the
-- owner, while a client's own update still runs as anon or authenticated.
create function public.profiles_block_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    raise exception 'profile_locked: use set_user_blocked to block an account'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_block_guard before update on public.profiles
  for each row when (new.blocked_at is distinct from old.blocked_at)
  execute function public.profiles_block_guard();

-- A blocked admin has no rights left. The check before every API request already
-- refuses them; this covers storage and realtime, which do not go through it.
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid() and blocked_at is null
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role in ('admin', 'superadmin') from public.profiles where id = auth.uid() and blocked_at is null), false)
$$;

create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role = 'superadmin' from public.profiles where id = auth.uid() and blocked_at is null), false)
$$;

create or replace function public.has_avatar_room()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) < 5
    and not exists (
      select 1 from public.profiles p where p.id = (select auth.uid()) and p.blocked_at is not null
    )
  from storage.objects o
  where o.bucket_id = 'avatars'
    and o.name like (select auth.uid())::text || '/%'
$$;

create function public.set_user_blocked(p_user_id uuid, p_blocked boolean)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.profiles;
  result timestamptz;
begin
  if not public.is_admin() then
    raise exception 'user_block_forbidden: only admins may block an account' using errcode = '42501';
  end if;
  if p_blocked is null then
    raise exception 'user_block_invalid: say whether to block or unblock' using errcode = '22023';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'user_block_self: you cannot block your own account' using errcode = '42501';
  end if;

  select * into target from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'user_block_not_found: that user does not exist' using errcode = 'P0002';
  end if;
  if target.role <> 'user' and not public.is_superadmin() then
    raise exception 'user_block_forbidden: only a superadmin may block an admin' using errcode = '42501';
  end if;

  update public.profiles
  set blocked_at = case when p_blocked then coalesce(blocked_at, now()) end
  where id = p_user_id
  returning blocked_at into result;

  -- The auth service refuses sign-ins and refreshes until this time. It cannot
  -- read 'infinity'.
  update auth.users
  set banned_until = case when p_blocked then now() + interval '100 years' end
  where id = p_user_id;

  -- Refresh tokens go with their session.
  if p_blocked then
    delete from auth.sessions where user_id = p_user_id;
  end if;

  return result;
end;
$$;

revoke execute on function public.set_user_blocked(uuid, boolean) from public, anon;
grant execute on function public.set_user_blocked(uuid, boolean) to authenticated;

-- Runs before every API request (PostgREST db_pre_request), because an access
-- token stays valid for up to an hour after its session is deleted. An error in
-- here refuses every request, so keep it this small.
create function public.refuse_blocked_user()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is not null
     and exists (select 1 from public.profiles where id = caller and blocked_at is not null) then
    raise exception 'account_blocked: this account has been blocked' using errcode = '42501';
  end if;
end;
$$;

grant execute on function public.refuse_blocked_user() to anon, authenticated, service_role;

alter role authenticator set pgrst.db_pre_request = 'public.refuse_blocked_user';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
