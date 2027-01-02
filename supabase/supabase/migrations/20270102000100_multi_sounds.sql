-- How words and phrases are split and said in a multi (openspec change
-- auto-highlight-multis). The verse editor looks here before it guesses from
-- the spelling. Admins only: nothing on the website reads it.

create table public.multi_sounds (
  id text primary key default public.prefixed_id('msd'),
  phrase text not null,
  -- The phrase as the editor looks it up: lower case, no apostrophes, one space
  -- for any other punctuation.
  phrase_key text not null generated always as (
    btrim(regexp_replace(regexp_replace(lower(phrase), '[''’]', '', 'g'), '[^[:alnum:]]+', ' ', 'g'))
  ) stored,
  syllables text[] not null,
  sounds text[] not null,
  note text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint multi_sounds_phrase_key unique (phrase_key),
  constraint multi_sounds_phrase_required check (phrase_key <> ''),
  constraint multi_sounds_sound_per_syllable check (
    cardinality(syllables) > 0 and cardinality(syllables) = cardinality(sounds)
  ),
  constraint multi_sounds_vowels check (sounds <@ array['A', 'E', 'I', 'O', 'U']),
  constraint multi_sounds_spell_phrase check (
    regexp_replace(lower(array_to_string(syllables, '')), '[^[:alnum:]]', '', 'g') = replace(phrase_key, ' ', '')
  )
);

create trigger multi_sounds_audit before insert or update on public.multi_sounds
  for each row execute function public.stamp_audit();

alter table public.multi_sounds enable row level security;
create policy "multi_sounds: admin read" on public.multi_sounds
  for select to authenticated using (public.is_admin());
create policy "multi_sounds: admin insert" on public.multi_sounds
  for insert to authenticated with check (public.is_admin());
create policy "multi_sounds: admin update" on public.multi_sounds
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- Unlike other content, a plain admin may delete an entry: nothing points to
-- it, and a wrong one spoils every later guess.
create policy "multi_sounds: admin delete" on public.multi_sounds
  for delete to authenticated using (public.is_admin());

insert into public.multi_sounds (phrase, syllables, sounds) values
  ('imagery', '{i,mage,ry}', '{I,I,I}'),
  ('blades', '{blades}', '{E}'),
  ('chaos', '{cha,os}', '{E,O}'),
  ('blades of chaos', '{blades,of,cha,os}', '{E,O,E,O}'),
  ('cut', '{cut}', '{A}'),
  ('punch', '{punch}', '{A}');
