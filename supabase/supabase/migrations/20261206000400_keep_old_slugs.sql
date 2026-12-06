-- Renaming a record regenerates its slug. The old slug is kept in
-- slug_history so addresses shared before the rename keep resolving; the web
-- detail lookups match id, then current slug, then a former slug, and the
-- site redirects a former slug to the current one. create or replace keeps
-- the detail functions' signatures and grants.

create table public.slug_history (
  table_name text not null,
  slug text not null,
  record_id text not null,
  replaced_at timestamptz not null default now(),
  primary key (table_name, slug)
);

create index slug_history_record_idx on public.slug_history (table_name, record_id);

alter table public.slug_history enable row level security;
create policy "slug_history: public read" on public.slug_history for select to anon, authenticated using (true);

-- Written only by these triggers, so it runs as the owner. A slug becoming
-- current again (or taken by another record) stops being a former slug.
create function public.record_slug_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.slug_history where table_name = tg_table_name and record_id = old.id;
    return old;
  end if;
  if new.slug is distinct from old.slug then
    if old.slug is not null and old.slug <> '' then
      insert into public.slug_history (table_name, slug, record_id, replaced_at)
      values (tg_table_name, old.slug, new.id, now())
      on conflict (table_name, slug) do update set record_id = excluded.record_id, replaced_at = excluded.replaced_at;
    end if;
    if new.slug is not null then
      delete from public.slug_history where table_name = tg_table_name and slug = new.slug;
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.record_slug_history() from public, anon, authenticated;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['founders', 'leagues', 'locations', 'events', 'reppins', 'techniques', 'judges', 'emcees', 'battles'] loop
    execute format('create trigger %s_slug_history after update on public.%I for each row execute function public.record_slug_history()', tbl, tbl);
    execute format('create trigger %s_slug_history_delete after delete on public.%I for each row execute function public.record_slug_history()', tbl, tbl);
  end loop;
end;
$$;

create or replace function public.web_battle_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with battle as (
    select * from public.battles
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'battles' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ),
  refs as (
    select
      r.*,
      g.battle_id as group_battle_id,
      g.label as group_label,
      g.start_line_id as group_start_line_id,
      g.start_line_uid as group_start_line_uid,
      case
        when nullif(trim(r.target_battle_id), '') is not null then trim(r.target_battle_id)
        when r.target_verse_group_id is not null then coalesce(g.battle_id, r.source_battle_id)
        else r.source_battle_id
      end as link_battle_id
    from public.verse_references r
    join battle on battle.id = r.source_battle_id
    left join public.verse_groups g on g.id = r.target_verse_group_id
  ),
  resolved as (
    select
      refs.*,
      lb.slug as link_slug,
      lb.name as link_name,
      tb.slug as target_slug,
      case
        when refs.kind in ('line-reference', 'line-parody')
          then public.web_find_line(refs.link_battle_id, refs.target_line_id, refs.target_line_uid)
        when refs.kind in ('line-verse-group', 'verse-group-parody', 'highlight-verse-group') and refs.group_battle_id is not null
          then public.web_find_line(refs.link_battle_id, refs.group_start_line_id, refs.group_start_line_uid)
      end as target_line
    from refs
    left join public.battles lb on lb.id = refs.link_battle_id
    left join public.battles tb on tb.id = refs.target_battle_id
  )
  select public.web_battle_card(b.id) || jsonb_build_object(
    'verse', b.verse,
    'verses', b.verses,
    'rhymeTags', b.rhyme_tags,
    'emcees', coalesce((
      select jsonb_agg(public.web_emcee_ref(be.emcee_id) || jsonb_build_object(
        'wins', coalesce(rec.wins, 0),
        'losses', coalesce(rec.losses, 0),
        'shortDescription', e.short_description
      ) order by be.position)
      from public.battle_emcees be
      join public.emcees e on e.id = be.emcee_id
      left join public.emcee_records(array[be.emcee_id]) rec on true
      where be.battle_id = b.id
    ), '[]'::jsonb),
    'verseGroups', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id,
        'label', g.label,
        'explanation', g.explanation,
        'roundNumber', g.round_number,
        'speaker', g.speaker,
        'startLineId', g.start_line_id,
        'endLineId', g.end_line_id,
        'techniques', to_jsonb(g.techniques)
      ) order by g.round_number, g.start_line_id, g.id)
      from public.verse_groups g
      where g.battle_id = b.id
    ), '[]'::jsonb),
    'references', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'scope', r.scope,
        'kind', r.kind,
        'lineId', r.line_id,
        'lineUid', r.line_uid,
        'verseGroupId', r.verse_group_id,
        'start', r.start_index,
        'end', r.end_index,
        'targetLineId', r.target_line_id,
        'targetLineUid', r.target_line_uid,
        'targetVerseGroupId', r.target_verse_group_id,
        'targetEmceeId', r.target_emcee_id,
        'targetLeagueId', r.target_league_id,
        'targetBattleId', r.target_battle_id,
        'targetBattleSlug', case
          when r.link_battle_id <> b.id then r.link_slug
          when r.target_battle_id is not null then r.target_slug
        end,
        'linkBattleId', r.link_battle_id,
        'linkBattleName', case when r.link_battle_id <> b.id then r.link_name end,
        'targetTimestamp', (r.target_line).timestamp,
        'targetLineText', case
          when r.kind in ('line-reference', 'line-parody') then nullif(trim((r.target_line).text), '')
          when r.kind in ('line-verse-group', 'verse-group-parody', 'highlight-verse-group') then nullif(trim(r.group_label), '')
        end,
        'targetEventId', r.target_event_id,
        'externalLabel', r.external_label,
        'externalUrl', r.external_url
      ) order by r.created_at, r.id)
      from resolved r
    ), '[]'::jsonb),
    'judging', coalesce((
      select jsonb_agg(jsonb_build_object(
        'content', j ->> 'content',
        'votedFor', coalesce(j -> 'votedFor', '[]'::jsonb),
        'judge', jsonb_build_object(
          'id', j ->> 'judgeId',
          'alias', coalesce(
            (select e.alias from public.emcees e where e.id = j ->> 'judgeId'),
            (select jd.name from public.judges jd where jd.id = j ->> 'judgeId'),
            'Unknown'
          )
        )
      ) order by ord)
      from jsonb_array_elements(b.judging) with ordinality as x(j, ord)
    ), '[]'::jsonb)
  )
  from battle b
$$;

create or replace function public.web_emcee_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', e.id,
    'alias', e.alias,
    'slug', e.slug,
    'firstName', e.first_name,
    'lastName', e.last_name,
    'image', public.web_image(e.image, e.image_source),
    'imageSource', public.web_image(e.image, e.image_source),
    'imageBlurHash', e.image_blur_hash,
    'shortDescription', e.short_description,
    'longDescription', e.long_description,
    'wins', coalesce(rec.wins, 0),
    'losses', coalesce(rec.losses, 0),
    'winRate', coalesce(rec.win_rate, 0),
    'accolades', to_jsonb(e.accolades),
    'otherAliases', to_jsonb(e.other_aliases),
    'twitter', e.twitter,
    'youtube', e.youtube,
    'facebook', e.facebook,
    'spotify', e.spotify,
    'instagram', e.instagram,
    'hometown', e.hometown,
    'updatedAt', e.updated_at,
    'updatedBy', (select jsonb_build_object('username', p.username) from public.public_profiles(array[e.updated_by]) p)
  )
  from (
    select * from public.emcees
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'emcees' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) e
  left join public.emcee_records(array[e.id]) rec on true
$$;

create or replace function public.web_event_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    '_id', ev.id,
    'name', ev.name,
    'slug', ev.slug,
    'date', ev.date,
    'image', public.web_image(ev.image, ev.image_source),
    'imageSource', public.web_image(ev.image, ev.image_source),
    'league', case when l.id is null then null else jsonb_build_object('_id', l.id, 'name', l.name, 'slug', l.slug) end,
    'location', case when loc.id is null then null else jsonb_build_object('_id', loc.id, 'name', loc.name, 'slug', loc.slug) end
  )
  from (
    select * from public.events
    where id = p_handle or slug = p_handle
      or id = (select h.record_id from public.slug_history h where h.table_name = 'events' and h.slug = p_handle)
    order by (id = p_handle) desc, (slug is not distinct from p_handle) desc
    limit 1
  ) ev
  left join public.leagues l on l.id = ev.league_id
  left join public.locations loc on loc.id = ev.location_id
$$;

create or replace function public.web_location_detail(p_handle text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select public.web_location_json(loc)
  from public.locations loc
  where loc.id = p_handle or loc.slug = p_handle
    or loc.id = (select h.record_id from public.slug_history h where h.table_name = 'locations' and h.slug = p_handle)
  order by (loc.id = p_handle) desc, (loc.slug is not distinct from p_handle) desc
  limit 1
$$;
