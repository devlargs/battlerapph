-- Live battle updates for the admin console (Battles and Verses pages).
-- Every battle change made by a signed-in user (in practice an admin, as RLS
-- allows no one else to write battles) is broadcast on the private Realtime
-- topic `admin:battles`. The message carries only the battle id, the kind of
-- change, whether the verses changed and who made it: never lyrics. Changes
-- with no caller (the service role: the YouTube stats refresh, imports) are
-- not broadcast. Only admins may receive on the topic or send presence to it.

create function public.broadcast_battle_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  battle_id text := coalesce(new.id, old.id);
begin
  if actor is null then
    return null;
  end if;
  begin
    perform realtime.send(
      jsonb_build_object(
        'id', battle_id,
        'op', lower(tg_op),
        'versesChanged', tg_op = 'UPDATE' and new.verses_revision is distinct from old.verses_revision,
        'byId', actor,
        'byName', (select p.username from public.profiles p where p.id = actor)
      ),
      'battle_changed',
      'admin:battles',
      true
    );
  exception when others then
    -- A broadcast must never fail the save.
    null;
  end;
  return null;
end;
$$;

revoke execute on function public.broadcast_battle_change() from public, anon, authenticated;

create trigger battles_broadcast_change
after insert or update or delete on public.battles
for each row execute function public.broadcast_battle_change();

create policy "admin:battles: admins receive"
on realtime.messages
for select
to authenticated
using (realtime.topic() = 'admin:battles' and public.is_admin());

create policy "admin:battles: admins send presence"
on realtime.messages
for insert
to authenticated
with check (realtime.topic() = 'admin:battles' and public.is_admin());
