-- Likes and dislikes on annotations and feedback, the props they add up to, and
-- a user's annotations on their page (openspec change user-annotations-and-props).

create table public.contribution_votes (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  annotation_id text references public.line_annotations (id) on delete cascade,
  feedback_id text references public.feedbacks (id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(annotation_id, feedback_id) = 1),
  unique (annotation_id, user_id),
  unique (feedback_id, user_id)
);
create index contribution_votes_user_idx on public.contribution_votes (user_id);

create trigger contribution_votes_touch before update on public.contribution_votes
  for each row execute function public.touch_updated_at();

-- Only the functions below reach the table, so nobody can list voters.
alter table public.contribution_votes enable row level security;
revoke all on public.contribution_votes from public, anon, authenticated;

-- What anyone may see on a user's page, and so what may be voted on and counts
-- as props. Feedback needs an author who shares it. Lyrics need their line in
-- battle_lines, which leaves out hidden lines. For the functions below only.
create view public.public_contributions with (security_invoker = true) as
  select a.id, a.created_by as author_id
  from public.line_annotations a
  where a.created_by is not null
    and exists (
      select 1 from public.battle_lines l
      where l.battle_id = a.battle_id and l.uid = a.line_uid
    )
  union all
  select f.id, f.created_by
  from public.feedbacks f
  join public.profiles p on p.id = f.created_by and p.show_feedback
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
    end;

revoke all on public.public_contributions from public, anon, authenticated;

-- { id: { likes, dislikes, mine } } for up to 100 ids; an id the public cannot
-- see is left out.
create function public.web_contribution_votes(p_ids text[])
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(c.id, jsonb_build_object(
    'likes', t.likes,
    'dislikes', t.dislikes,
    'mine', t.mine
  )), '{}'::jsonb)
  from public.public_contributions c
  cross join lateral (
    select
      count(*) filter (where v.value = 1) as likes,
      count(*) filter (where v.value = -1) as dislikes,
      coalesce(max(v.value) filter (where v.user_id = auth.uid()), 0) as mine
    from public.contribution_votes v
    where v.annotation_id = c.id or v.feedback_id = c.id
  ) t
  where c.id = any (p_ids[1:100])
$$;

revoke execute on function public.web_contribution_votes(text[]) from public;
grant execute on function public.web_contribution_votes(text[]) to anon, authenticated, service_role;

-- Likes (1), dislikes (-1) or takes the caller's vote back (0). Returns the new
-- counts of that contribution.
create function public.set_contribution_vote(p_id text, p_value integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_author uuid;
begin
  if v_uid is null then
    raise exception 'contribution_vote_signed_out' using errcode = '42501';
  end if;
  if p_value is null or p_value not in (-1, 0, 1) then
    raise exception 'contribution_vote_invalid' using errcode = '22023';
  end if;

  select c.author_id into v_author from public.public_contributions c where c.id = p_id;
  if not found then
    raise exception 'contribution_vote_not_found' using errcode = 'P0002';
  end if;
  if v_author = v_uid then
    raise exception 'contribution_vote_own' using errcode = '22023';
  end if;

  if p_value = 0 then
    delete from public.contribution_votes
    where user_id = v_uid and (annotation_id = p_id or feedback_id = p_id);
  elsif exists (select 1 from public.line_annotations where id = p_id) then
    insert into public.contribution_votes (user_id, annotation_id, value)
    values (v_uid, p_id, p_value)
    on conflict (annotation_id, user_id) do update set value = excluded.value;
  else
    insert into public.contribution_votes (user_id, feedback_id, value)
    values (v_uid, p_id, p_value)
    on conflict (feedback_id, user_id) do update set value = excluded.value;
  end if;

  return public.web_contribution_votes(array[p_id]) -> p_id;
end;
$$;

revoke execute on function public.set_contribution_vote(text, integer) from public, anon;
grant execute on function public.set_contribution_vote(text, integer) to authenticated, service_role;

-- Null for an unknown user. Shown whether or not the user shares feedback:
-- annotations already carry their author's name on battle pages. Security
-- definer because visitors cannot read battle_lines; one line per annotation.
create function public.web_user_annotations(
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
    select id from public.profiles where lower(username) = lower(p_username)
  ),
  shown as (
    select a.*
    from public.line_annotations a
    join person on person.id = a.created_by
    where a.id in (select c.id from public.public_contributions c where c.author_id = person.id)
  ),
  page as (
    select s.*
    from shown s
    order by s.created_at desc, s.id desc
    limit public.web_clamp(p_limit, 1, 50)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'lineId', p.line_id,
        'lineUid', p.line_uid,
        'lineText', (
          select l.text from public.battle_lines l
          where l.battle_id = p.battle_id and l.uid = p.line_uid
          limit 1
        ),
        'start', p.start_index,
        'end', p.end_index,
        'body', p.body,
        'createdAt', p.created_at,
        'battle', jsonb_build_object('name', b.name, 'slug', coalesce(b.slug, b.id))
      ) order by p.created_at desc, p.id desc)
      from page p
      join public.battles b on b.id = p.battle_id
    ), '[]'::jsonb),
    'totalCount', (select count(*) from shown)
  )
  from person
$$;

revoke execute on function public.web_user_annotations(text, integer, integer) from public;
grant execute on function public.web_user_annotations(text, integer, integer) to anon, authenticated, service_role;

-- As in 20261229000900, with the user's props, and what is public read from the
-- view above.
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
    join person on person.id = f.created_by
    where f.id in (select c.id from public.public_contributions c where c.author_id = person.id)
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
    'props', coalesce((
      select sum(v.value)
      from public.public_contributions c
      join public.contribution_votes v on v.annotation_id = c.id or v.feedback_id = c.id
      where c.author_id = person.id
    ), 0),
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
