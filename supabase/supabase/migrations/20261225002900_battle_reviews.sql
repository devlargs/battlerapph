-- Battle reviews: a 1 to 5 rating and a written review, one per signed-in user
-- per battle. The author edits or deletes their own; admins delete any. The
-- table is not readable by visitors directly: the public list goes through
-- web_battle_reviews so it can show usernames without opening profiles.
-- A user may post 10 reviews in any rolling hour.

create table public.battle_reviews (
  id text primary key default public.prefixed_id('rev'),
  battle_id text not null references public.battles (id) on delete cascade,
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (battle_id, created_by)
);
create index battle_reviews_battle_idx on public.battle_reviews (battle_id, created_at desc);
create index battle_reviews_author_idx on public.battle_reviews (created_by, created_at);

create trigger battle_reviews_touch before update on public.battle_reviews
  for each row execute function public.touch_updated_at();

create function public.battle_reviews_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtext('battle_reviews:' || v_uid::text));

  if (select count(*) from public.battle_reviews r
      where r.created_by = v_uid and r.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'review_rate_limited' using errcode = '54000';
  end if;

  return new;
end;
$$;

revoke execute on function public.battle_reviews_guard() from public, anon, authenticated;

create trigger battle_reviews_guard before insert on public.battle_reviews
  for each row execute function public.battle_reviews_guard();

alter table public.battle_reviews enable row level security;

create policy "battle_reviews: own or admin read" on public.battle_reviews
  for select to authenticated using (created_by = auth.uid() or public.is_admin());
create policy "battle_reviews: signed-in insert as self" on public.battle_reviews
  for insert to authenticated with check (created_by = auth.uid());
create policy "battle_reviews: owner update" on public.battle_reviews
  for update to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());
create policy "battle_reviews: owner or admin delete" on public.battle_reviews
  for delete to authenticated using (created_by = auth.uid() or public.is_admin());

revoke all on public.battle_reviews from anon, authenticated;
grant select, delete on public.battle_reviews to authenticated;
grant insert (battle_id, rating, body) on public.battle_reviews to authenticated;
grant update (rating, body) on public.battle_reviews to authenticated;

create function public.battle_review_json(p_review public.battle_reviews)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p_review.id,
    'rating', p_review.rating,
    'body', p_review.body,
    'createdAt', p_review.created_at,
    'updatedAt', p_review.updated_at,
    'author', jsonb_build_object(
      'id', p_review.created_by,
      'username', coalesce(
        (select p.username from public.profiles p where p.id = p_review.created_by),
        'Unknown'
      )
    )
  )
$$;

revoke execute on function public.battle_review_json(public.battle_reviews) from public, anon, authenticated;

create function public.web_battle_reviews(
  p_battle text,
  p_limit integer default 20,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(public.battle_review_json(r) order by r.created_at desc, r.id desc)
      from (
        select x.*
        from public.battle_reviews x
        where x.battle_id = p_battle
        order by x.created_at desc, x.id desc
        limit least(greatest(coalesce(p_limit, 20), 1), 50)
        offset greatest(coalesce(p_offset, 0), 0)
      ) r
    ), '[]'::jsonb),
    'total', (select count(*) from public.battle_reviews x where x.battle_id = p_battle),
    'average', (select round(avg(x.rating), 1) from public.battle_reviews x where x.battle_id = p_battle)
  )
$$;

revoke execute on function public.web_battle_reviews(text, integer, integer) from public;
grant execute on function public.web_battle_reviews(text, integer, integer) to anon, authenticated, service_role;

create function public.web_my_battle_review(p_battle text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.battle_review_json(r)
  from public.battle_reviews r
  where r.battle_id = p_battle and r.created_by = auth.uid()
$$;

revoke execute on function public.web_my_battle_review(text) from public, anon;
grant execute on function public.web_my_battle_review(text) to authenticated, service_role;
