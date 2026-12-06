-- The previous-editors credit lists only approvers whose current role is
-- admin or superadmin, so someone since demoted is no longer credited.
-- create or replace keeps the signature, security definer and grants.

create or replace function public.web_previous_editors(p_page_id text)
returns table (id uuid, username text)
language sql
stable
security definer
set search_path = ''
as $$
  with approved as (
    select f.updated_by, f.created_at
    from public.feedbacks f
    where f.page_id = p_page_id and f.status = 'approved'
    order by f.created_at desc, f.id
    offset 1
    limit 50
  ),
  latest as (
    select distinct on (a.updated_by) a.updated_by, a.created_at
    from approved a
    where a.updated_by is not null
    order by a.updated_by, a.created_at desc
  )
  select p.id, p.username
  from latest
  join public.profiles p on p.id = latest.updated_by
  where p.role in ('admin', 'superadmin')
  order by latest.created_at desc, p.id
  limit 3
$$;
