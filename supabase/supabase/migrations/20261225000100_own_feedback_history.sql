-- A signed-in user's own feedback history, and withdrawing a pending item
-- (openspec change own-feedback-history).
--
-- Withdrawing marks the row 'withdrawn' instead of deleting it, so it still
-- counts towards the hourly submission limits and admins keep the record.
-- feedbacks has no client update policy; withdraw_feedback is the one narrow
-- write a user gets. The status guard keeps 'withdrawn' final for everyone,
-- admins included.

create function public.feedbacks_status_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    if old.status = 'withdrawn' then
      raise exception 'feedback_withdrawn: % was withdrawn by its author', old.id;
    end if;
    if new.status = 'withdrawn' and old.status <> 'pending' then
      raise exception 'feedback_withdraw_not_pending: % is %', old.id, old.status;
    end if;
  end if;
  return new;
end;
$$;

create trigger feedbacks_status_guard before update of status on public.feedbacks
  for each row execute function public.feedbacks_status_guard();

create function public.withdraw_feedback(p_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.feedbacks%rowtype;
begin
  if auth.uid() is null then
    raise exception 'feedback_not_withdrawable: sign in first';
  end if;
  update public.feedbacks
  set status = 'withdrawn'
  where id = p_id and created_by = auth.uid() and status = 'pending'
  returning * into v_row;
  if not found then
    raise exception 'feedback_not_withdrawable: %', p_id;
  end if;
  return jsonb_build_object('id', v_row.id, 'status', v_row.status, 'updatedAt', v_row.updated_at);
end;
$$;

revoke execute on function public.withdraw_feedback(text) from public, anon;
grant execute on function public.withdraw_feedback(text) to authenticated, service_role;

-- Security invoker: RLS already limits feedbacks to the author (or an admin);
-- the explicit created_by filter keeps an admin's history to their own items.
create function public.web_my_feedback(
  p_status text default null,
  p_limit integer default 20,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with mine as (
    select f.*
    from public.feedbacks f
    where auth.uid() is not null
      and f.created_by = auth.uid()
      and (nullif(p_status, '') is null or f.status::text = p_status)
  ),
  page as (
    select m.*
    from mine m
    order by m.created_at desc, m.id desc
    limit public.web_clamp(p_limit, 1, 50)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'page', p.page,
        'pageId', p.page_id,
        'field', p.field,
        'status', p.status,
        'content', p.content,
        'createdAt', p.created_at,
        'updatedAt', p.updated_at,
        'target', case p.page
          when 'emcee' then (select jsonb_build_object('name', e.alias, 'slug', coalesce(e.slug, e.id)) from public.emcees e where e.id = p.page_id)
          when 'league' then (select jsonb_build_object('name', l.name, 'slug', coalesce(l.slug, l.id)) from public.leagues l where l.id = p.page_id)
          when 'location' then (select jsonb_build_object('name', lo.name, 'slug', coalesce(lo.slug, lo.id)) from public.locations lo where lo.id = p.page_id)
          else (select jsonb_build_object('name', b.name, 'slug', coalesce(b.slug, b.id)) from public.battles b where b.id = p.page_id)
        end
      ) order by p.created_at desc, p.id desc)
      from page p
    ), '[]'::jsonb),
    'totalCount', (select count(*) from mine)
  )
$$;

revoke execute on function public.web_my_feedback(text, integer, integer) from public, anon;
grant execute on function public.web_my_feedback(text, integer, integer) to authenticated, service_role;
