-- A user's page also counts the feedback that was rejected (openspec change
-- user-page-rejected-count). Otherwise the same as in 20261229000500.
create or replace function public.web_user_feedback(
  p_username text,
  p_limit integer default 20,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with person as (
    select id, username, show_feedback
    from public.profiles
    where lower(username) = lower(p_username)
  ),
  shared as (
    select f.id, f.page, f.page_id, f.field, f.status, f.content, f.created_at, f.updated_at
    from public.feedbacks f
    join person on person.id = f.created_by and person.show_feedback
    where f.status <> 'withdrawn'
      and case
        when f.page <> 'verse' then true
        when f.content is not json object then false
        else exists (
          select 1
          from public.battle_lines l
          where l.battle_id = f.page_id
            and case
              when coalesce(f.content::jsonb ->> 'lineUid', '') <> '' then l.uid = f.content::jsonb ->> 'lineUid'
              else l.line_id::text = f.content::jsonb ->> 'lineId'
            end
        )
      end
  ),
  page as (
    select s.*
    from shared s
    order by s.created_at desc, s.id desc
    limit public.web_clamp(p_limit, 1, 50)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'username', person.username,
    'isPublic', person.show_feedback,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'page', p.page,
        'pageId', p.page_id,
        'field', p.field,
        'status', p.status,
        'content', case when p.field = 'image' then '' else p.content end,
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
    'totalCount', (select count(*) from shared),
    'approvedCount', (select count(*) from shared where status = 'approved'),
    'rejectedCount', (select count(*) from shared where status = 'rejected')
  )
  from person
$$;
