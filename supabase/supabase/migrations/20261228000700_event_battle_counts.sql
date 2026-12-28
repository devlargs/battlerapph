-- Admin Events "Battles", "Videos" and the "Battle videos" filter, as PostgREST
-- computed columns on events. A battle uploaded in parts counts once and has a
-- video when any of its parts has one; promos count.

create or replace function public.event_battle_count(e public.events)
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select count(*)::integer
  from public.battles b
  where b.event_id = e.id and b.part_of is null
$$;

create or replace function public.event_video_count(e public.events)
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select count(*)::integer
  from public.battles b
  where b.event_id = e.id
    and b.part_of is null
    and exists (
      select 1
      from public.battles g
      where (g.id = b.id or g.part_of = b.id)
        and (g.youtube_id is not null or g.youtube_video_urls <> '{}')
    )
$$;

-- PostgREST cannot compare two columns, so the filter reads this one.
create or replace function public.event_video_status(e public.events)
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when c.battles = 0 then 'NO_BATTLES'
    when c.videos = 0 then 'NONE'
    when c.videos < c.battles then 'SOME'
    else 'ALL'
  end
  from (
    select public.event_battle_count(e) as battles, public.event_video_count(e) as videos
  ) c
$$;

grant execute on function
  public.event_battle_count(public.events),
  public.event_video_count(public.events),
  public.event_video_status(public.events)
to anon, authenticated;
