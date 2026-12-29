-- Public user pages (openspec change public-user-feedback): a user may share
-- the feedback they sent, and content pages credit who updated them last.

-- Off by default: feedback sent so far was sent while it was private. The
-- existing own-row update policy lets the owner change it.
alter table public.profiles
  add column show_feedback boolean not null default false;

comment on column public.profiles.show_feedback is
  'Whether anyone may read this user''s feedback on their page (web_user_feedback).';

-- Page addresses are lowercase, so usernames must differ by more than capitals.
create unique index profiles_username_lower_key on public.profiles (lower(username));

create or replace function public.generate_username(email text)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  base text := left(regexp_replace(lower(split_part(coalesce(email, ''), '@', 1)), '[^a-z0-9]', '', 'g'), 10);
  candidate text;
begin
  if length(base) < 3 then
    base := 'battlerapper';
  end if;
  loop
    candidate := base || lpad(floor(random() * 1000)::int::text, 3, '0');
    exit when not exists (select 1 from public.profiles where lower(username) = candidate);
    base := base || floor(random() * 10)::int::text;
  end loop;
  return candidate;
end;
$$;

-- Null for an unknown user. Security definer because visitors cannot read
-- profiles or feedbacks, so every column returned here is public. A lyric
-- correction needs its line in battle_lines, which leaves out hidden lines. An
-- avatar suggestion says only that it was made.
create function public.web_user_feedback(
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
    'approvedCount', (select count(*) from shared where status = 'approved')
  )
  from person
$$;

revoke execute on function public.web_user_feedback(text, integer, integer) from public;
grant execute on function public.web_user_feedback(text, integer, integer) to anon, authenticated, service_role;

-- Who a content page credits: the later of its record's last editor and the
-- author of the latest approved feedback on it, skipping superadmins and
-- authors who keep their feedback private. Approving a line correction saves
-- the battle in the same transaction; the author wins that tie. Ids carry
-- their table's prefix, so one id matches one table at most.
create function public.web_last_updated_by(p_id text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with record as (
    select updated_by, updated_at from public.battles where id = p_id
    union all
    select updated_by, updated_at from public.emcees where id = p_id
    union all
    select updated_by, updated_at from public.events where id = p_id
    union all
    select updated_by, updated_at from public.locations where id = p_id
    union all
    select updated_by, updated_at from public.leagues where id = p_id
    union all
    select updated_by, updated_at from public.tournaments where id = p_id
  ),
  credits as (
    select p.username, r.updated_at, false as by_feedback
    from record r
    join public.profiles p on p.id = r.updated_by
    where p.role <> 'superadmin'
    union all
    select p.username, f.updated_at, true
    from public.feedbacks f
    join public.profiles p on p.id = f.created_by
    where f.page_id = p_id and f.status = 'approved' and p.show_feedback and p.role <> 'superadmin'
  )
  select jsonb_build_object('username', c.username)
  from credits c
  order by c.updated_at desc, c.by_feedback desc, c.username
  limit 1
$$;

revoke execute on function public.web_last_updated_by(text) from public;
grant execute on function public.web_last_updated_by(text) to anon, authenticated, service_role;
