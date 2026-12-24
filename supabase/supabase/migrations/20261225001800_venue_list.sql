-- The website's venue list (issue #46): how many events each venue held and in
-- which years, and a small copy of its picture for cards.

alter table public.locations add column card_image text;

comment on column public.locations.card_image is
  'Public URL of a small webp copy of the picture, for cards. Null: use the picture itself.';

-- A new picture without a new copy must not keep showing the old one.
create function public.clear_stale_card_image()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.web_image(new.image, new.image_source) is distinct from public.web_image(old.image, old.image_source)
    and new.card_image is not distinct from old.card_image
  then
    new.card_image := null;
  end if;
  return new;
end
$$;

create trigger clear_stale_card_image
  before update on public.locations
  for each row execute function public.clear_stale_card_image();

-- Both provinces are in CALABARZON; these rows never got their region.
update public.locations
set region = 'CALABARZON'
where region is null and province in ('Cavite', 'Rizal');

create or replace function public.web_location_json(loc public.locations)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', loc.id,
    'name', loc.name,
    'slug', loc.slug,
    'province', loc.province,
    'region', loc.region,
    'address', loc.address,
    'imageSource', public.web_image(loc.image, loc.image_source),
    'cardImage', loc.card_image,
    'googleEmbedUrl', loc.google_embed_url
  )
$$;

create or replace function public.web_locations(p_limit integer default 100, p_offset integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'locations', coalesce((
      select jsonb_agg(
        (public.web_location_json(page.loc) - 'googleEmbedUrl') || jsonb_build_object(
          'eventCount', coalesce(held.event_count, 0),
          'firstEventYear', held.first_year,
          'lastEventYear', held.last_year
        )
        order by lower((page.loc).name)
      )
      from (
        select loc
        from public.locations loc
        order by lower(loc.name)
        limit public.web_clamp(p_limit, 1, 1000)
        offset greatest(coalesce(p_offset, 0), 0)
      ) page
      left join (
        select
          ev.location_id,
          count(*)::integer as event_count,
          extract(year from min(ev.date) at time zone 'Asia/Manila')::integer as first_year,
          extract(year from max(ev.date) at time zone 'Asia/Manila')::integer as last_year
        from public.events ev
        where ev.location_id is not null
        group by ev.location_id
      ) held on held.location_id = (page.loc).id
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.locations)
  )
$$;
