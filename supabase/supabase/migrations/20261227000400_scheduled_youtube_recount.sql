-- Recount every battle's YouTube views and likes once a day, visited or not.
-- pg_cron calls start_youtube_recount(), which logs a run and posts its id to
-- the youtube edge function (the YouTube key lives there). The function
-- claims the run, asks YouTube 50 videos at a time and saves each group.
-- A run's id is unguessable, works once and for 10 minutes, so no key is
-- stored here. Stop it with: select cron.unschedule('youtube-recount');

do $$
begin
  -- The test replay has neither extension and stubs what is used of them.
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
  end if;
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net with schema extensions;
  end if;
end;
$$;

create table public.youtube_recounts (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  claimed_at timestamptz,
  finished_at timestamptz,
  counted integer
);
alter table public.youtube_recounts enable row level security;
revoke all on public.youtube_recounts from public, anon, authenticated;
grant select, insert, update, delete on public.youtube_recounts to service_role;

create function public.start_youtube_recount()
returns uuid
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_run uuid;
begin
  delete from public.youtube_recounts where started_at < now() - interval '30 days';
  insert into public.youtube_recounts default values returning id into v_run;
  perform net.http_post(
    url := 'https://wlgbcoihtxwrjbjujvls.supabase.co/functions/v1/youtube',
    body := jsonb_build_object('action', 'recount', 'run', v_run),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 140000
  );
  return v_run;
end;
$$;

-- The battles to recount, or null when the run is unknown, used or too old.
create function public.claim_youtube_recount(p_run uuid)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = ''
as $$
begin
  update public.youtube_recounts
  set claimed_at = now()
  where id = p_run and claimed_at is null and started_at > now() - interval '10 minutes';
  if not found then
    return null;
  end if;

  return (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', b.id,
          'videoUrl', b.youtube_video_urls[1],
          'checkThumbnail', b.youtube_hd_thumbnail is null
        )
        order by b.id
      ),
      '[]'::jsonb
    )
    from public.battles b
    where b.youtube_video_urls[1] is not null
  );
end;
$$;

-- Stores one group of counts and returns how many battles took them. A battle
-- whose first link changed since the claim is left alone.
create function public.save_youtube_recount(p_counts jsonb)
returns integer
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_saved integer;
begin
  update public.battles b
  set youtube_views = c.views,
      youtube_likes = c.likes,
      youtube_stats_updated_at = now(),
      youtube_published_at = coalesce(c."publishedAt", b.youtube_published_at),
      youtube_duration_seconds = coalesce(c."durationSeconds", b.youtube_duration_seconds),
      youtube_hd_thumbnail = coalesce(c."hdThumbnail", b.youtube_hd_thumbnail)
  from jsonb_to_recordset(p_counts) as c(
    id text,
    "videoUrl" text,
    views bigint,
    likes bigint,
    "publishedAt" timestamptz,
    "durationSeconds" integer,
    "hdThumbnail" boolean
  )
  where b.id = c.id and b.youtube_video_urls[1] = c."videoUrl";
  get diagnostics v_saved = row_count;
  return v_saved;
end;
$$;

revoke execute on function public.start_youtube_recount() from public, anon, authenticated, service_role;
revoke execute on function public.claim_youtube_recount(uuid) from public, anon, authenticated;
revoke execute on function public.save_youtube_recount(jsonb) from public, anon, authenticated;
grant execute on function public.claim_youtube_recount(uuid) to service_role;
grant execute on function public.save_youtube_recount(jsonb) to service_role;

-- 19:00 UTC is 3:00 AM in the Philippines.
select cron.schedule('youtube-recount', '0 19 * * *', 'select public.start_youtube_recount()');
