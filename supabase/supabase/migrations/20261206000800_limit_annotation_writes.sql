-- Annotations: limit how much one account can write and how much a battle page
-- reads. Ordinary signed-in users get 30 annotations in any rolling hour and
-- 500 in total; admins and callers with no auth.uid() (service role, import)
-- are not limited. Every annotation must point to a real line of its battle
-- and its span must fit inside that line (offsets are UTF-16 units, as the
-- site measures them in the browser).

create index line_annotations_author_idx on public.line_annotations (created_by, created_at);

alter table public.line_annotations drop constraint line_annotations_body_check;
alter table public.line_annotations
  add constraint line_annotations_body_check check (length(trim(body)) between 1 and 1000);

create function public.utf16_length(p_text text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select char_length(p_text) + char_length(regexp_replace(p_text, '[^\U00010000-\U0010FFFF]', '', 'g'))
$$;

create function public.line_annotations_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_line_text text;
begin
  if tg_op = 'INSERT'
     or new.battle_id is distinct from old.battle_id
     or new.line_uid is distinct from old.line_uid
     or new.start_index is distinct from old.start_index
     or new.end_index is distinct from old.end_index then
    select l.text into v_line_text
    from public.battle_lines l
    where l.battle_id = new.battle_id and l.uid = new.line_uid;

    if not found then
      raise exception 'annotation_line_not_found' using errcode = '23514';
    end if;
    if new.end_index > public.utf16_length(v_line_text) then
      raise exception 'annotation_span_out_of_range' using errcode = '23514';
    end if;
  end if;

  if tg_op = 'INSERT' and v_uid is not null and not public.is_admin() then
    perform pg_advisory_xact_lock(hashtext('line_annotations:' || v_uid::text));

    if (select count(*) from public.line_annotations a where a.created_by = v_uid) >= 500 then
      raise exception 'annotation_total_limit' using errcode = '54000';
    end if;
    if (select count(*) from public.line_annotations a
        where a.created_by = v_uid and a.created_at > now() - interval '1 hour') >= 30 then
      raise exception 'annotation_hourly_limit' using errcode = '54000';
    end if;
  end if;

  return new;
end;
$$;

revoke execute on function public.line_annotations_guard() from public, anon, authenticated;

create trigger line_annotations_guard before insert or update on public.line_annotations
  for each row execute function public.line_annotations_guard();

create or replace function public.web_battle_annotations(p_battle_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    '_id', a.id,
    'battleId', a.battle_id,
    'lineUid', a.line_uid,
    'lineId', a.line_id,
    'start', a.start_index,
    'end', a.end_index,
    'body', a.body,
    'createdAt', a.created_at,
    'author', jsonb_build_object('username', coalesce(p.username, 'Unknown'))
  ) order by a.created_at, a.id), '[]'::jsonb)
  from (
    select *
    from public.line_annotations x
    where x.battle_id = p_battle_id
    order by x.created_at desc, x.id desc
    limit 500
  ) a
  left join public.public_profiles(array[a.created_by]) p on true
$$;
