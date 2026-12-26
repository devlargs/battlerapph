-- web_battle_card says whether a battle is its event's main event, so the
-- website can mark it. Only part 1 can carry the mark; later parts follow it.
create or replace function public.web_battle_card(p_battle_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', b.id,
    'name', b.name,
    'slug', b.slug,
    'type', b.type,
    'promo', b.promo,
    'isMainEvent', (select m.is_main_event from public.battles m where m.id = grp.main_id),
    'youtubeId', b.youtube_id,
    'youtubeVideoUrls', to_jsonb(b.youtube_video_urls),
    'youtubeViews', public.web_battle_group_views(grp.main_id),
    'updatedAt', b.updated_at,
    'createdAt', b.created_at,
    'partNumber', case
      when b.part_of is not null then b.part_number::int
      when jsonb_array_length(grp.parts) > 0 then 1
    end,
    'partOf', (
      select jsonb_build_object('_id', m.id, 'name', m.name, 'slug', m.slug)
      from public.battles m where m.id = b.part_of
    ),
    'parts', grp.parts,
    'emcees', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) order by be.position)
      from public.battle_emcees be
      where be.battle_id = b.id
    ), '[]'::jsonb),
    'winners', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) order by be.position)
      from public.battle_emcees be
      where be.battle_id = grp.main_id and be.is_winner
    ), '[]'::jsonb),
    'event', jsonb_build_object(
      '_id', coalesce(ev.id, ''),
      'name', coalesce(ev.name, ''),
      'slug', ev.slug,
      'date', ev.date,
      'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
      'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
    )
  )
  from public.battles b
  cross join lateral (
    select
      coalesce(b.part_of, b.id) as main_id,
      case when exists (select 1 from public.battles x where x.part_of = coalesce(b.part_of, b.id)) then (
        select jsonb_agg(jsonb_build_object(
          '_id', g.id,
          'name', g.name,
          'slug', g.slug,
          'partNumber', coalesce(g.part_number::int, 1),
          'youtubeId', g.youtube_id,
          'youtubeViews', g.youtube_views
        ) order by coalesce(g.part_number, 1), g.id)
        from public.battles g
        where g.id = coalesce(b.part_of, b.id) or g.part_of = coalesce(b.part_of, b.id)
      ) else '[]'::jsonb end as parts
  ) grp
  left join public.events ev on ev.id = b.event_id
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
  where b.id = p_battle_id
$$;
