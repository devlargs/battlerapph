-- "Your feedback" names and links the tournament of a tournament correction
-- (openspec change tournament-facts-correction). Same function as in
-- 20261225000500_my_feedback_event_target.sql, plus the `tournament` target.

create or replace function public.web_my_feedback(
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
          when 'event' then (select jsonb_build_object('name', ev.name, 'slug', coalesce(ev.slug, ev.id)) from public.events ev where ev.id = p.page_id)
          when 'tournament' then (select jsonb_build_object('name', t.name, 'slug', coalesce(t.slug, t.id)) from public.tournaments t where t.id = p.page_id)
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
