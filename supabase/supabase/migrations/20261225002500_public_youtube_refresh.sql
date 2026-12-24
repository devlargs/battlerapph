-- Visitors may ask for a battle's YouTube counts to be refreshed (issue #18
-- closed this until it had limits). The youtube edge function calls
-- claim_youtube_refresh() before it asks YouTube:
--   one attempt per battle per 24 hours, whoever asks
--   30 an hour per visitor address (IPv6 by /64; unreadable ones share one)
--   2,000 in any 24 hours in total, of YouTube's 10,000 daily units
-- Attempts are kept apart from battles.youtube_stats_updated_at so the date
-- shown as "Counted" only moves when counts were stored.

create table public.youtube_refresh_attempts (
  battle_id text primary key references public.battles (id) on delete cascade,
  visitor text,
  attempted_at timestamptz not null default now()
);
alter table public.youtube_refresh_attempts enable row level security;
revoke all on public.youtube_refresh_attempts from public, anon, authenticated;
grant select, insert, update, delete on public.youtube_refresh_attempts to service_role;

create function public.claim_youtube_refresh(p_slug text, p_ip text, p_trusted boolean default false)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_battle record;
  v_ip inet;
  v_visitor text := 'unknown';
  v_locked boolean := false;
begin
  loop
    select b.id, b.youtube_video_urls[1] as video_url, b.youtube_views, b.youtube_likes, b.youtube_stats_updated_at
    into v_battle
    from public.battles b
    where b.slug = p_slug;

    if not found then
      return jsonb_build_object('status', 'not_found');
    end if;
    if v_battle.video_url is null then
      return jsonb_build_object('status', 'no_video');
    end if;
    if v_battle.youtube_stats_updated_at > now() - interval '24 hours'
      or exists (
        select 1 from public.youtube_refresh_attempts a
        where a.battle_id = v_battle.id and a.attempted_at > now() - interval '24 hours'
      )
    then
      return jsonb_build_object(
        'status', 'fresh',
        'views', v_battle.youtube_views,
        'likes', v_battle.youtube_likes,
        'countedAt', v_battle.youtube_stats_updated_at
      );
    end if;

    exit when v_locked;
    -- A visitor never waits for the lock, so a flood cannot hold connections.
    if p_trusted then
      perform pg_advisory_xact_lock(hashtext('claim_youtube_refresh'));
    elsif not pg_try_advisory_xact_lock(hashtext('claim_youtube_refresh')) then
      return jsonb_build_object('status', 'limited');
    end if;
    v_locked := true;
  end loop;

  if pg_input_is_valid(btrim(coalesce(p_ip, '')), 'inet') then
    v_ip := btrim(p_ip)::inet;
    v_visitor := case family(v_ip)
      when 6 then network(set_masklen(v_ip, 64))::text
      else host(v_ip)
    end;
  end if;

  if not p_trusted and (
    (select count(*) from public.youtube_refresh_attempts a
      where a.visitor = v_visitor and a.attempted_at > now() - interval '1 hour') >= 30
    or (select count(*) from public.youtube_refresh_attempts a
      where a.attempted_at > now() - interval '24 hours') >= 2000
  ) then
    return jsonb_build_object('status', 'limited');
  end if;

  update public.youtube_refresh_attempts
  set visitor = null
  where visitor is not null and attempted_at <= now() - interval '1 hour';

  insert into public.youtube_refresh_attempts (battle_id, visitor, attempted_at)
  values (v_battle.id, case when not p_trusted then v_visitor end, now())
  on conflict (battle_id) do update
    set visitor = excluded.visitor, attempted_at = excluded.attempted_at;

  return jsonb_build_object('status', 'claimed', 'id', v_battle.id, 'videoUrl', v_battle.video_url);
end;
$$;

revoke execute on function public.claim_youtube_refresh(text, text, boolean) from public, anon, authenticated;
grant execute on function public.claim_youtube_refresh(text, text, boolean) to service_role;

-- A recount is not an edit: keep updated_at (the sitemap's last-modified
-- date) when a write with no user changed nothing but the counts. Named to
-- run after battles_audit, which stamps updated_at.
create function public.keep_updated_at_on_recount()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_counts constant text[] := array['youtube_views', 'youtube_likes', 'youtube_stats_updated_at', 'updated_at'];
begin
  if auth.uid() is null and to_jsonb(new) - v_counts = to_jsonb(old) - v_counts then
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;

create trigger battles_recount_keeps_date
  before update of youtube_views, youtube_likes, youtube_stats_updated_at on public.battles
  for each row execute function public.keep_updated_at_on_recount();
