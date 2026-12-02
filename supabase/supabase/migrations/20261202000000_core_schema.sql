-- Battle Rap PH on Postgres. Replaces the MongoDB collections the NestJS API
-- owned. Ids keep the API's `<prefix>_<uuid>` shape so every stored link,
-- reference and URL from the Mongo era still resolves after the import.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

create type public.user_role as enum ('user', 'admin', 'superadmin');
create type public.signed_in_via as enum ('DEFAULT', 'GOOGLE', 'REDDIT', 'FACEBOOK');
create type public.battle_type as enum ('ONE_VS_ONE', 'TWO_VS_TWO', 'THREE_VS_THREE', 'FIVE_VS_FIVE', 'ROYAL_RUMBLE');
create type public.verse_status as enum ('EMPTY', 'IN_PROGRESS', 'PUBLISHED');
create type public.feedback_page as enum ('emcee', 'battle', 'verse', 'league', 'location');
create type public.feedback_status as enum ('pending', 'rejected', 'approved');
create type public.feedback_field as enum (
  'alias', 'firstName', 'lastName', 'shortDescription', 'location', 'longDescription', 'hometown',
  'facebook', 'instagram', 'twitter', 'youtube', 'spotify', 'about', 'phone', 'address', 'email'
);
create type public.site_settings_type as enum ('PRIVACY_POLICY', 'TERMS_AND_CONDITIONS', 'COPYRIGHT_DISCLAIMER', 'ABOUT');
create type public.verse_reference_scope as enum ('line', 'verse-group', 'highlight');
create type public.verse_reference_kind as enum (
  'line-reference', 'line-parody', 'line-verse-group', 'verse-group-parody', 'highlight-emcee',
  'highlight-league', 'highlight-battle', 'highlight-event', 'highlight-verse-group', 'external'
);

create function public.prefixed_id(prefix text)
returns text
language sql
volatile
set search_path = ''
as $$
  select prefix || '_' || gen_random_uuid()::text
$$;

-- Same rule as largs-utils generateSlug, which produced every Mongo slug.
create function public.slugify(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(trim(both '-' from regexp_replace(lower(coalesce(value, '')), '[^a-z0-9]+', '-', 'g')), '')
$$;

-- Profiles ------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  legacy_id text unique,
  email text not null unique,
  username text not null unique,
  first_name text,
  last_name text,
  image text,
  image_blur_hash text,
  role public.user_role not null default 'user',
  signed_in_via public.signed_in_via not null default 'DEFAULT',
  ip_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role in ('admin', 'superadmin') from public.profiles where id = auth.uid()), false)
$$;

create function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role = 'superadmin' from public.profiles where id = auth.uid()), false)
$$;

grant execute on function public.current_user_role() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_superadmin() to anon, authenticated, service_role;

create function public.generate_username(email text)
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
    exit when not exists (select 1 from public.profiles where username = candidate);
    base := base || floor(random() * 10)::int::text;
  end loop;
  return candidate;
end;
$$;

-- Every auth user gets a profile here, never by client insert. The role is
-- always `user`: a sign-up cannot mint an admin.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  full_name text := nullif(trim(coalesce(meta ->> 'full_name', meta ->> 'name', '')), '');
  provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
begin
  insert into public.profiles (id, email, username, first_name, last_name, image, signed_in_via)
  values (
    new.id,
    lower(new.email),
    public.generate_username(new.email),
    coalesce(nullif(meta ->> 'first_name', ''), nullif(meta ->> 'given_name', ''), split_part(full_name, ' ', 1)),
    coalesce(
      nullif(meta ->> 'last_name', ''),
      nullif(meta ->> 'family_name', ''),
      nullif(substr(full_name, length(split_part(full_name, ' ', 1)) + 2), '')
    ),
    coalesce(meta ->> 'avatar_url', meta ->> 'picture'),
    case provider when 'google' then 'GOOGLE'::public.signed_in_via when 'facebook' then 'FACEBOOK'::public.signed_in_via else 'DEFAULT'::public.signed_in_via end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Owners edit their own name, username and picture. Only a superadmin changes
-- a role or an email (email changes go through auth).
create function public.profiles_guard_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.id is distinct from old.id or new.legacy_id is distinct from old.legacy_id then
    raise exception 'profile_locked: id cannot change';
  end if;
  if (new.role is distinct from old.role or new.email is distinct from old.email or new.signed_in_via is distinct from old.signed_in_via)
     and not public.is_superadmin() then
    raise exception 'profile_role_locked: only a superadmin may change a role';
  end if;
  if new.role is distinct from old.role and old.id = auth.uid() then
    raise exception 'profile_role_self: you cannot change your own role';
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.profiles_guard_update();

alter table public.profiles enable row level security;

create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: update own or superadmin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_superadmin())
  with check (id = auth.uid() or public.is_superadmin());
create policy "profiles: superadmin deletes" on public.profiles
  for delete to authenticated using (public.is_superadmin() and id <> auth.uid());

-- What anyone may see of a user: the byline on an annotation or an edit.
create function public.public_profiles(ids uuid[])
returns table (id uuid, username text, first_name text, last_name text, image text, image_blur_hash text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.username, p.first_name, p.last_name, p.image, p.image_blur_hash
  from public.profiles p
  where p.id = any(ids)
$$;

grant execute on function public.public_profiles(uuid[]) to anon, authenticated, service_role;

-- Shared triggers -------------------------------------------------------------

-- created_by / updated_by follow the signed-in caller. With no caller (the
-- import, the service role) whatever the statement supplied is kept.
create function public.stamp_audit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(auth.uid(), new.created_by);
    new.updated_by := coalesce(new.updated_by, new.created_by);
  else
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    new.updated_by := coalesce(auth.uid(), new.updated_by);
    new.updated_at := now();
  end if;
  return new;
end;
$$;

-- Keeps `slug` in step with the column named in the trigger argument. An
-- insert that brings its own slug (the import) keeps it.
create function public.sync_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  source text := to_jsonb(new) ->> tg_argv[0];
  old_source text;
begin
  if tg_op = 'INSERT' then
    new.slug := coalesce(nullif(new.slug, ''), public.slugify(source));
  else
    old_source := to_jsonb(old) ->> tg_argv[0];
    if source is distinct from old_source then
      new.slug := public.slugify(source);
    end if;
  end if;
  return new;
end;
$$;

-- Reference data --------------------------------------------------------------

create table public.founders (
  id text primary key default public.prefixed_id('fnd'),
  alias text not null unique,
  slug text unique,
  first_name text,
  last_name text,
  image text,
  image_source text,
  image_blur_hash text,
  facebook text,
  instagram text,
  twitter text,
  website text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leagues (
  id text primary key default public.prefixed_id('leg'),
  name text not null unique,
  slug text unique,
  about text,
  facebook text,
  instagram text,
  twitter text,
  website text,
  image text,
  image_blur_hash text,
  image_source text,
  is_complete boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.league_founders (
  league_id text not null references public.leagues (id) on delete cascade,
  founder_id text not null references public.founders (id) on delete cascade,
  position integer not null default 0,
  primary key (league_id, founder_id)
);
create index league_founders_founder_idx on public.league_founders (founder_id);

create table public.locations (
  id text primary key default public.prefixed_id('loc'),
  name text not null unique,
  slug text unique,
  address text not null default '',
  email text,
  phone text,
  google_embed_url text,
  province text,
  region text,
  image text,
  image_blur_hash text,
  image_source text,
  is_complete boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id text primary key default public.prefixed_id('evt'),
  name text not null unique,
  slug text unique,
  location_id text references public.locations (id) on delete restrict,
  league_id text references public.leagues (id) on delete restrict,
  date timestamptz,
  image text,
  image_blur_hash text,
  image_source text,
  is_complete boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_league_idx on public.events (league_id);
create index events_location_idx on public.events (location_id);
create index events_date_idx on public.events (date desc);

create table public.reppins (
  id text primary key default public.prefixed_id('rpn'),
  name text not null unique,
  slug text unique,
  image text,
  image_blur_hash text,
  image_source text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.techniques (
  id text primary key default public.prefixed_id('tch'),
  name text not null unique,
  slug text unique,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.judges (
  id text primary key default public.prefixed_id('jdg'),
  name text not null unique,
  slug text unique,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.creators (
  id text primary key default public.prefixed_id('cre'),
  first_name text not null,
  last_name text not null,
  description text,
  title text[] not null default '{}',
  image text,
  image_blur_hash text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.emcees (
  id text primary key default public.prefixed_id('emc'),
  alias text not null unique,
  slug text unique,
  first_name text,
  last_name text,
  short_description text,
  long_description text,
  other_aliases text[] not null default '{}',
  accolades text[] not null default '{}',
  -- [{ "city": string | null, "province": string, "region": string }]
  hometown jsonb not null default '[]'::jsonb check (jsonb_typeof(hometown) = 'array'),
  facebook text,
  instagram text,
  twitter text,
  youtube text,
  spotify text,
  image text,
  image_blur_hash text,
  image_source text,
  is_complete boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index emcees_alias_trgm_idx on public.emcees using gin (alias extensions.gin_trgm_ops);

create table public.emcee_reppins (
  emcee_id text not null references public.emcees (id) on delete cascade,
  reppin_id text not null references public.reppins (id) on delete cascade,
  position integer not null default 0,
  primary key (emcee_id, reppin_id)
);
create index emcee_reppins_reppin_idx on public.emcee_reppins (reppin_id);

create table public.emcee_techniques (
  emcee_id text not null references public.emcees (id) on delete cascade,
  technique_id text not null references public.techniques (id) on delete cascade,
  position integer not null default 0,
  primary key (emcee_id, technique_id)
);
create index emcee_techniques_technique_idx on public.emcee_techniques (technique_id);

-- Battles -----------------------------------------------------------------------

create function public.clean_verse_text(verse text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(trim(lower(
    regexp_replace(
      regexp_replace(regexp_replace(coalesce(verse, ''), '<[^>]*>', ' ', 'g'), '\s+', ' ', 'g'),
      '[^\w\s\-'']', ' ', 'g'
    )
  )), '')
$$;

create table public.battles (
  id text primary key default public.prefixed_id('btl'),
  name text not null unique,
  slug text unique,
  type public.battle_type not null,
  promo boolean not null default false,
  event_id text references public.events (id) on delete restrict,
  youtube_video_urls text[] not null default '{}',
  youtube_id text unique,
  youtube_views bigint not null default 0,
  youtube_likes bigint not null default 0,
  youtube_stats_updated_at timestamptz,
  image text,
  image_blur_hash text,
  hashtags text[] not null default '{}',
  verse text,
  verse_clean text,
  -- [{ id: int, uid: text, timestamp: number, roundNumber: int | null, speaker: text, text: text }]
  verses jsonb check (verses is null or jsonb_typeof(verses) = 'array'),
  -- [{ id: text, lineId: int, syllables: [{ word, color, start, end }] }]
  rhyme_tags jsonb check (rhyme_tags is null or jsonb_typeof(rhyme_tags) = 'array'),
  -- [{ judgeId: text (jdg_ or emc_), content: text, votedFor: text[] }]
  judging jsonb not null default '[]'::jsonb check (jsonb_typeof(judging) = 'array'),
  status public.verse_status not null default 'EMPTY',
  is_complete boolean not null default false,
  verse_is_complete boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index battles_event_idx on public.battles (event_id);
create index battles_created_idx on public.battles (created_at desc);
create index battles_status_idx on public.battles (status);
create index battles_name_trgm_idx on public.battles using gin (name extensions.gin_trgm_ops);

create function public.battles_derive()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.verse_clean := public.clean_verse_text(new.verse);
  if new.youtube_id is null and coalesce(array_length(new.youtube_video_urls, 1), 0) > 0 then
    new.youtube_id := substring(new.youtube_video_urls[1] from '(?:youtube\.com/(?:watch\?v=|embed/|v/|shorts/)|youtu\.be/)([A-Za-z0-9_-]{11})');
  end if;
  return new;
end;
$$;

create trigger battles_derive before insert or update on public.battles
  for each row execute function public.battles_derive();

-- Who battled. `position` keeps the API's order: the first half of a team
-- battle is one side. A winner is a participant with `is_winner`.
create table public.battle_emcees (
  battle_id text not null references public.battles (id) on delete cascade,
  emcee_id text not null references public.emcees (id) on delete restrict,
  position integer not null default 0,
  is_winner boolean not null default false,
  primary key (battle_id, emcee_id)
);
create index battle_emcees_emcee_idx on public.battle_emcees (emcee_id);

-- The API kept a battle_records collection in sync by hand. Here it is
-- derived: every participant of a non-promo battle that has a winner.
create view public.battle_records
with (security_invoker = true)
as
select
  be.emcee_id as participant_id,
  b.id as battle_id,
  e.league_id,
  b.type as battle_type,
  be.is_winner as winner,
  b.created_at
from public.battle_emcees be
join public.battles b on b.id = be.battle_id
left join public.events e on e.id = b.event_id
where not b.promo
  and exists (select 1 from public.battle_emcees w where w.battle_id = b.id and w.is_winner);

create table public.verse_groups (
  id text primary key default public.prefixed_id('vgr'),
  battle_id text not null references public.battles (id) on delete cascade,
  round_number integer not null,
  speaker text not null,
  start_line_id integer not null,
  end_line_id integer not null,
  start_line_uid text,
  end_line_uid text,
  label text,
  explanation text,
  techniques text[] not null default '{}',
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index verse_groups_battle_idx on public.verse_groups (battle_id, start_line_id);
create index verse_groups_label_trgm_idx on public.verse_groups using gin (label extensions.gin_trgm_ops);

create table public.verse_references (
  id text primary key default public.prefixed_id('vrf'),
  source_battle_id text not null references public.battles (id) on delete cascade,
  scope public.verse_reference_scope not null,
  kind public.verse_reference_kind not null,
  line_id integer,
  line_uid text,
  verse_group_id text,
  start_index integer,
  end_index integer,
  target_line_id integer,
  target_line_uid text,
  target_verse_group_id text,
  target_emcee_id text,
  target_league_id text,
  target_battle_id text,
  target_event_id text,
  external_label text,
  external_url text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index verse_references_source_idx on public.verse_references (source_battle_id, line_id);
create index verse_references_target_battle_idx on public.verse_references (target_battle_id, target_line_uid);
create index verse_references_target_group_idx on public.verse_references (target_verse_group_id);
create index verse_references_target_emcee_idx on public.verse_references (target_emcee_id);
create index verse_references_target_league_idx on public.verse_references (target_league_id);
create index verse_references_target_event_idx on public.verse_references (target_event_id);

-- One row per verse line, rebuilt from battles.verses by trigger. It is what
-- line search and the "bars" listings read; never write it directly.
create table public.battle_lines (
  battle_id text not null references public.battles (id) on delete cascade,
  line_id integer not null,
  uid text,
  timestamp double precision,
  round_number integer,
  speaker text not null,
  text text not null,
  search tsvector generated always as (to_tsvector('simple', coalesce(speaker, '') || ' ' || coalesce(text, ''))) stored,
  primary key (battle_id, line_id)
);
create index battle_lines_uid_idx on public.battle_lines (uid);
create index battle_lines_search_idx on public.battle_lines using gin (search);
create index battle_lines_text_trgm_idx on public.battle_lines using gin (text extensions.gin_trgm_ops);

create function public.battles_sync_lines()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.verses is not distinct from old.verses then
    return new;
  end if;
  delete from public.battle_lines where battle_id = new.id;
  if new.verses is not null then
    insert into public.battle_lines (battle_id, line_id, uid, timestamp, round_number, speaker, text)
    select distinct on ((v ->> 'id')::int)
      new.id,
      (v ->> 'id')::int,
      v ->> 'uid',
      (v ->> 'timestamp')::double precision,
      (v ->> 'roundNumber')::int,
      coalesce(v ->> 'speaker', ''),
      coalesce(v ->> 'text', '')
    from jsonb_array_elements(new.verses) v
    where v ? 'id';
  end if;
  return new;
end;
$$;

create trigger battles_sync_lines after insert or update of verses on public.battles
  for each row execute function public.battles_sync_lines();

create table public.line_annotations (
  id text primary key default public.prefixed_id('ann'),
  battle_id text not null references public.battles (id) on delete cascade,
  line_uid text not null,
  line_id integer not null,
  start_index integer not null check (start_index >= 0),
  end_index integer not null check (end_index >= start_index),
  body text not null check (length(trim(body)) between 1 and 5000),
  created_by uuid references public.profiles (id) on delete cascade,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index line_annotations_battle_idx on public.line_annotations (battle_id, created_at);
create index line_annotations_line_idx on public.line_annotations (battle_id, line_uid);

create table public.featured_battles (
  id text primary key default public.prefixed_id('fbt'),
  month_year text not null unique check (month_year ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  battle_id text not null references public.battles (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Inbox -------------------------------------------------------------------------

create table public.contacts (
  id text primary key default public.prefixed_id('ctc'),
  first_name text not null,
  last_name text not null,
  email text not null,
  concern text not null,
  archived boolean not null default false,
  ip_address text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contacts_created_idx on public.contacts (created_at desc);

create table public.feedbacks (
  id text primary key default public.prefixed_id('fdb'),
  page public.feedback_page not null,
  page_id text not null,
  content text not null,
  field public.feedback_field,
  ip_address text not null default '',
  status public.feedback_status not null default 'pending',
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index feedbacks_page_idx on public.feedbacks (page_id, created_at desc);
create index feedbacks_creator_idx on public.feedbacks (created_by, created_at desc);
create index feedbacks_status_idx on public.feedbacks (status);

create table public.site_settings (
  id text primary key default public.prefixed_id('sts'),
  type public.site_settings_type not null unique,
  content text not null default '',
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (type)
select t from unnest(enum_range(null::public.site_settings_type)) t;

-- Triggers on every content table -------------------------------------------------

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'founders', 'leagues', 'locations', 'events', 'reppins', 'techniques', 'judges', 'creators',
    'emcees', 'battles', 'verse_groups', 'verse_references', 'line_annotations', 'featured_battles',
    'contacts', 'feedbacks', 'site_settings'
  ] loop
    execute format('create trigger %I before insert or update on public.%I for each row execute function public.stamp_audit()', tbl || '_audit', tbl);
  end loop;
end;
$$;

create trigger founders_slug before insert or update on public.founders for each row execute function public.sync_slug('alias');
create trigger leagues_slug before insert or update on public.leagues for each row execute function public.sync_slug('name');
create trigger locations_slug before insert or update on public.locations for each row execute function public.sync_slug('name');
create trigger events_slug before insert or update on public.events for each row execute function public.sync_slug('name');
create trigger reppins_slug before insert or update on public.reppins for each row execute function public.sync_slug('name');
create trigger techniques_slug before insert or update on public.techniques for each row execute function public.sync_slug('name');
create trigger judges_slug before insert or update on public.judges for each row execute function public.sync_slug('name');
create trigger emcees_slug before insert or update on public.emcees for each row execute function public.sync_slug('alias');
create trigger battles_slug before insert or update on public.battles for each row execute function public.sync_slug('name');

-- Row level security ------------------------------------------------------------
-- Content is public to read. Admins (admin or superadmin) create and edit it;
-- deleting it is superadmin-only, as it was in the API. Join tables follow
-- their parent's editors, since editing a battle replaces its participants.

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'founders', 'leagues', 'locations', 'events', 'reppins', 'techniques', 'judges', 'creators',
    'emcees', 'battles'
  ] loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('create policy "%s: public read" on public.%I for select to anon, authenticated using (true)', tbl, tbl);
    execute format('create policy "%s: admin insert" on public.%I for insert to authenticated with check (public.is_admin())', tbl, tbl);
    execute format('create policy "%s: admin update" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', tbl, tbl);
    execute format('create policy "%s: superadmin delete" on public.%I for delete to authenticated using (public.is_superadmin())', tbl, tbl);
  end loop;

  foreach tbl in array array[
    'league_founders', 'emcee_reppins', 'emcee_techniques', 'battle_emcees', 'verse_groups',
    'verse_references', 'featured_battles'
  ] loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('create policy "%s: public read" on public.%I for select to anon, authenticated using (true)', tbl, tbl);
    execute format('create policy "%s: admin insert" on public.%I for insert to authenticated with check (public.is_admin())', tbl, tbl);
    execute format('create policy "%s: admin update" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', tbl, tbl);
    execute format('create policy "%s: admin delete" on public.%I for delete to authenticated using (public.is_admin())', tbl, tbl);
  end loop;
end;
$$;

alter table public.battle_lines enable row level security;
create policy "battle_lines: public read" on public.battle_lines for select to anon, authenticated using (true);

alter table public.line_annotations enable row level security;
create policy "line_annotations: public read" on public.line_annotations
  for select to anon, authenticated using (true);
create policy "line_annotations: signed-in insert as self" on public.line_annotations
  for insert to authenticated with check (created_by = auth.uid());
create policy "line_annotations: owner or admin update" on public.line_annotations
  for update to authenticated using (created_by = auth.uid() or public.is_admin())
  with check (created_by = auth.uid() or public.is_admin());
create policy "line_annotations: owner or admin delete" on public.line_annotations
  for delete to authenticated using (created_by = auth.uid() or public.is_admin());

-- Contacts and feedback arrive through the `submit` edge function (service
-- role, after reCAPTCHA), so neither table has a client insert policy.
alter table public.contacts enable row level security;
create policy "contacts: admin read" on public.contacts for select to authenticated using (public.is_admin());
create policy "contacts: admin update" on public.contacts for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "contacts: superadmin delete" on public.contacts for delete to authenticated using (public.is_superadmin());

alter table public.feedbacks enable row level security;
create policy "feedbacks: own or admin read" on public.feedbacks
  for select to authenticated using (created_by = auth.uid() or public.is_admin());
create policy "feedbacks: admin update" on public.feedbacks for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "feedbacks: superadmin delete" on public.feedbacks for delete to authenticated using (public.is_superadmin());

alter table public.site_settings enable row level security;
create policy "site_settings: public read" on public.site_settings for select to anon, authenticated using (true);
create policy "site_settings: admin update" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Grants: projects created without automatic table grants need these, and
-- RLS still decides which rows a role reaches.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  grant usage, select on sequences to anon, authenticated, service_role;
