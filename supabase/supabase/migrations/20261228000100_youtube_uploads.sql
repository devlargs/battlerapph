-- New battle uploads on the watched YouTube channels
-- (openspec change youtube-upload-watch). Only the youtube function's `uploads`
-- action adds rows, with the service role.
create table public.youtube_uploads (
  id text primary key default public.prefixed_id('ytu'),
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  channel_id text not null,
  channel_name text not null,
  title text not null,
  published_at timestamptz not null,
  thumbnail_url text,
  first_seen_at timestamptz not null default now(),
  dismissed_at timestamptz,
  dismissed_by uuid references public.profiles (id) on delete set null
);
create index youtube_uploads_published_idx on public.youtube_uploads (published_at desc);

alter table public.youtube_uploads enable row level security;
revoke all on public.youtube_uploads from anon, authenticated;
grant select on public.youtube_uploads to authenticated;
grant update (dismissed_at) on public.youtube_uploads to authenticated;
grant select, insert, update, delete on public.youtube_uploads to service_role;

create policy "youtube_uploads: admin read" on public.youtube_uploads
  for select to authenticated using ((select public.is_admin()));
create policy "youtube_uploads: admin dismiss" on public.youtube_uploads
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- The time and the admin of a dismissal come from the server, never the client.
create function public.youtube_uploads_stamp_dismissal()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.dismissed_at is null then
    new.dismissed_by := null;
  elsif old.dismissed_at is null then
    new.dismissed_at := now();
    new.dismissed_by := auth.uid();
  else
    new.dismissed_at := old.dismissed_at;
  end if;
  return new;
end;
$$;

create trigger youtube_uploads_stamp_dismissal before update of dismissed_at on public.youtube_uploads
  for each row execute function public.youtube_uploads_stamp_dismissal();

-- Uploads no battle uses, computed on read so it can never go stale. The link
-- pattern is the one battles_derive() reads youtube_id with.
create view public.youtube_uploads_pending
with (security_invoker = true)
as
select
  u.id,
  u.youtube_id,
  u.channel_name,
  u.title,
  u.published_at,
  u.thumbnail_url,
  u.first_seen_at,
  u.dismissed_at is not null as dismissed
from public.youtube_uploads u
where not exists (select 1 from public.battles b where b.youtube_id = u.youtube_id)
  and not exists (
    select 1
    from public.battles b
    cross join lateral unnest(b.youtube_video_urls) as link(url)
    where substring(link.url from '(?:youtube\.com/(?:watch\?v=|embed/|v/|shorts/)|youtu\.be/)([A-Za-z0-9_-]{11})') = u.youtube_id
  );

revoke all on public.youtube_uploads_pending from anon, authenticated;
grant select on public.youtube_uploads_pending to authenticated, service_role;
