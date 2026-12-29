-- Self-service account settings (openspec change account-menu): users keep
-- their own profile picture, and a changed username follows the username rule.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- At most 5 files per account, so a script cannot fill the storage. Security
-- definer: the insert policy cannot count rows of its own table under RLS.
create function public.has_avatar_room()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) < 5
  from storage.objects o
  where o.bucket_id = 'avatars'
    and o.name like (select auth.uid())::text || '/%'
$$;

revoke execute on function public.has_avatar_room() from public, anon;
grant execute on function public.has_avatar_room() to authenticated;

create policy "avatars: owner read" on storage.objects
  for select to authenticated using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "avatars: owner insert" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'avatars'
    and storage.foldername(name) = array[(select auth.uid())::text]
    and public.has_avatar_room()
  );
create policy "avatars: owner delete" on storage.objects
  for delete to authenticated using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- The same rule as isValidUsername in packages/utils. Only a change made by the
-- owner is checked, so usernames from before the rule stay valid.
create function public.profiles_username_rule()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.id = auth.uid() and new.username !~ '^[A-Za-z0-9][A-Za-z0-9._-]{2,29}$' then
    raise exception 'profile_username_invalid: 3 to 30 letters, digits, dots, dashes or underscores'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger profiles_username_rule before update on public.profiles
  for each row when (new.username is distinct from old.username)
  execute function public.profiles_username_rule();
