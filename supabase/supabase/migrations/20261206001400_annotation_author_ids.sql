-- The site shows Edit and Delete only on the visitor's own annotations (or on
-- every annotation for an admin), so the battle's annotation list now names
-- each annotation's author id. The id is the profile uuid, already public
-- through public_profiles.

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
    'authorId', a.created_by,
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
