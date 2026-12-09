-- Self-service account deletion: feedback outlives the person who sent it.
--
-- 1. stamp_audit used to restore created_by on every update. The foreign key
--    on created_by is "on delete set null", so deleting a profile made that
--    update run and the restored value pointed at the profile being deleted:
--    the delete failed for anyone who had sent feedback. An update may now
--    clear created_by only when its profile is already gone. Clients still
--    cannot re-point or spoof it.
-- 2. The profile delete also clears the recorded IP address of that person's
--    feedback, in the same transaction.

create function public.profile_exists(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = p_id)
$$;

create or replace function public.stamp_audit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(auth.uid(), new.created_by);
    new.updated_by := coalesce(new.updated_by, new.created_by);
  else
    new.created_by := case
      when new.created_by is null and old.created_by is not null
        and not public.profile_exists(old.created_by)
      then null
      else old.created_by
    end;
    new.created_at := old.created_at;
    new.updated_by := coalesce(auth.uid(), new.updated_by);
    new.updated_at := now();
  end if;
  return new;
end;
$$;

create function public.clear_feedback_on_profile_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.feedbacks
  set ip_address = ''
  where created_by = old.id;
  return old;
end;
$$;

create trigger profiles_clear_feedback_before_delete
  before delete on public.profiles
  for each row execute function public.clear_feedback_on_profile_delete();
