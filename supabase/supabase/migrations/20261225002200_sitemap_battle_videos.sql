-- Battle rows of the sitemap carry their video (issue #51), so the website can
-- describe it in Google's video sitemap format. Only the page's own rows are
-- joined back to battles, by primary key.
create or replace function public.web_sitemap_page(p_kind text, p_limit integer default 1000, p_offset integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with page as (
    select r.handle, r.updated_at, r.created_at, r.id
    from public.web_sitemap_rows(p_kind) r
    order by r.created_at, r.id
    limit public.web_clamp(p_limit, 1, 1000)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object('handle', p.handle, 'updatedAt', p.updated_at)
          || case when b.youtube_id is null then '{}'::jsonb else jsonb_build_object('video', jsonb_build_object(
            'youtubeId', b.youtube_id,
            'name', b.name,
            'hdThumbnail', coalesce(b.youtube_hd_thumbnail, false),
            'publishedAt', b.youtube_published_at,
            'durationSeconds', b.youtube_duration_seconds,
            'eventName', ev.name,
            'eventDate', ev.date,
            'createdAt', b.created_at
          )) end
        order by p.created_at, p.id)
      from page p
      left join public.battles b on p_kind = 'battles' and b.id = p.id
      left join public.events ev on ev.id = b.event_id
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.web_sitemap_rows(p_kind))
  )
$$;
