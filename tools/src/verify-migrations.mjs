import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm'
import { unaccent } from '@electric-sql/pglite/contrib/unaccent'

const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'supabase', 'supabase', 'migrations')

const supabaseStubs = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated, service_role;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  encrypted_password text,
  raw_user_meta_data jsonb default '{}'::jsonb,
  raw_app_meta_data jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid
$$;
create function auth.role() returns text language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
$$;
grant execute on all functions in schema auth to anon, authenticated, service_role;

create schema storage;
grant usage on schema storage to anon, authenticated, service_role;
create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name text,
  owner uuid
);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
grant execute on all functions in schema storage to anon, authenticated, service_role;
grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;

create schema realtime;
grant usage on schema realtime to anon, authenticated, service_role;
create table realtime.messages (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  extension text not null,
  payload jsonb,
  event text,
  private boolean default false,
  inserted_at timestamp default now()
);
alter table realtime.messages enable row level security;
grant select, insert on realtime.messages to anon, authenticated, service_role;
create function realtime.topic() returns text language sql stable as $$
  select nullif(current_setting('realtime.topic', true), '')
$$;
create function realtime.send(payload jsonb, event text, topic text, private boolean default true)
returns void language sql as $$
  insert into realtime.messages (topic, extension, payload, event, private)
  values (topic, 'broadcast', payload, event, private)
$$;
grant execute on all functions in schema realtime to anon, authenticated, service_role;

create schema cron;
create table cron.job (jobname text primary key, schedule text, command text);
create function cron.schedule(job_name text, schedule text, command text) returns void language sql as $$
  insert into cron.job values (job_name, schedule, command)
$$;
create schema net;
create table net.http_request_queue (url text, body jsonb, headers jsonb, timeout_milliseconds integer);
create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds integer) returns void language sql as $$
  insert into net.http_request_queue values (url, body, headers, timeout_milliseconds)
$$;
`

const files = readdirSync(migrationsDir)
  .filter((file) => file.endsWith('.sql'))
  .sort()

const db = new PGlite({ extensions: { pg_trgm, unaccent } })
await db.exec(supabaseStubs)

for (const file of files) {
  try {
    await db.exec(readFileSync(join(migrationsDir, file), 'utf8'))
    console.log(`applied ${file}`)
  } catch (error) {
    console.error(`FAILED ${file}: ${error.message}`)
    process.exit(1)
  }
}

let failures = 0

async function as(role, userId, fn) {
  const claims = JSON.stringify(userId ? { sub: userId, role } : { role })
  await db.exec(`set role ${role}; select set_config('request.jwt.claims', '${claims}', false);`)
  try {
    return await fn()
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claims', '', false);`)
  }
}

async function check(name, fn) {
  try {
    await fn()
    console.log(`ok   ${name}`)
  } catch (error) {
    failures += 1
    console.error(`FAIL ${name}: ${error.message}`)
  }
}

// Every caller names the error it expects, so an unrelated failure (a typo in
// the SQL, a missing column) cannot pass as "access denied".
async function rejects(promise, key) {
  if (typeof key !== 'string' || key === '') throw new Error('rejects() needs the expected error text')
  try {
    await promise
  } catch (error) {
    if (!String(error.message).includes(key)) {
      throw new Error(`expected "${key}", got "${error.message}"`)
    }
    return
  }
  throw new Error(`expected an error (${key})`)
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]))
  }
  return value
}

function equal(actual, expected, label) {
  if (JSON.stringify(canonical(actual)) !== JSON.stringify(canonical(expected))) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
}

const one = async (sql, params) => (await db.query(sql, params)).rows[0]

const superadmin = (await one(`insert into auth.users (email, raw_user_meta_data) values ('boss@example.com', '{"full_name":"Big Boss"}') returning id`)).id
const admin = (await one(`insert into auth.users (email) values ('editor@example.com') returning id`)).id
const fan = (await one(`insert into auth.users (email, raw_app_meta_data) values ('fan@example.com', '{"provider":"google"}') returning id`)).id
await db.query(`update public.profiles set role = 'superadmin' where id = $1`, [superadmin])
await db.query(`update public.profiles set role = 'admin' where id = $1`, [admin])

await check('a new auth user gets a profile with the user role', async () => {
  const profile = await one(`select role, username, first_name, last_name, signed_in_via from public.profiles where id = $1`, [fan])
  equal(profile.role, 'user', 'role')
  equal(profile.signed_in_via, 'GOOGLE', 'signed_in_via')
  if (!/^fan\d{3}$/.test(profile.username)) throw new Error(`username ${profile.username}`)
  const boss = await one(`select first_name, last_name from public.profiles where id = $1`, [superadmin])
  equal([boss.first_name, boss.last_name], ['Big', 'Boss'], 'name split')
})

await check('a user cannot promote themselves', () =>
  as('authenticated', fan, () => rejects(db.query(`update public.profiles set role = 'admin' where id = $1`, [fan]), 'profile_role_locked')),
)

await check('a user can rename themselves', () =>
  as('authenticated', fan, async () => {
    await db.query(`update public.profiles set first_name = 'Fanny' where id = $1`, [fan])
    equal((await one(`select first_name from public.profiles where id = $1`, [fan])).first_name, 'Fanny', 'first_name')
  }),
)

await check('anon cannot write content', () =>
  as('anon', null, () => rejects(db.query(`insert into public.leagues (name) values ('Nope')`), 'row-level security')),
)

await check('a plain user cannot write content', () =>
  as('authenticated', fan, () => rejects(db.query(`insert into public.leagues (name) values ('Nope')`), 'row-level security')),
)

let ids = {}
await check('an admin creates reference data with slugs and audit stamps', () =>
  as('authenticated', admin, async () => {
    ids.league = (await one(`insert into public.leagues (name) values ('FlipTop Battle League') returning id, slug, created_by`)).id
    const league = await one(`select slug, created_by from public.leagues where id = $1`, [ids.league])
    equal(league.slug, 'fliptop-battle-league', 'slug')
    equal(league.created_by, admin, 'created_by')
    ids.location = (await one(`insert into public.locations (name, address) values ('Tipsy Pig', 'Quezon City') returning id`)).id
    ids.event = (await one(`insert into public.events (name, league_id, location_id, date) values ('Ahon 15', $1, $2, now()) returning id`, [ids.league, ids.location])).id
    ids.emcees = []
    for (const alias of ['Loonie', 'Abra', 'Sinio', 'Shehyee', 'Smugglaz', 'Batas']) {
      ids.emcees.push((await one(`insert into public.emcees (alias) values ($1) returning id`, [alias])).id)
    }
    if (!ids.league.startsWith('leg_') || !ids.emcees[0].startsWith('emc_')) throw new Error('prefixed ids')
  }),
)

await check('renaming refreshes the slug', () =>
  as('authenticated', admin, async () => {
    await db.query(`update public.leagues set name = 'FlipTop' where id = $1`, [ids.league])
    equal((await one(`select slug from public.leagues where id = $1`, [ids.league])).slug, 'fliptop', 'slug')
  }),
)

const battleFields = (overrides = {}) =>
  JSON.stringify({
    name: 'Loonie vs Abra',
    type: 'ONE_VS_ONE',
    promo: false,
    event_id: ids.event,
    youtube_video_urls: ['https://www.youtube.com/watch?v=abcdefghijk'],
    ...overrides,
  })

await check('save_battle enforces the battle rules', () =>
  as('authenticated', admin, async () => {
    await rejects(db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields(), [ids.emcees[0]], [ids.emcees[0]]]), 'battle_emcee_count')
    await rejects(db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields(), ids.emcees.slice(0, 2), []]), 'battle_winner_count')
    await rejects(db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields(), ids.emcees.slice(0, 2), [ids.emcees[3]]]), 'battle_winner_not_emcee')
    await rejects(db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields({ promo: true }), ids.emcees.slice(0, 2), [ids.emcees[0]]]), 'battle_promo_winners')
    await rejects(
      db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields({ youtube_video_urls: ['https://youtu.be/abcdefghijk'] }), ids.emcees.slice(0, 2), [ids.emcees[0]]]),
      'battle_youtube_invalid',
    )
  }),
)

await check('save_battle creates a battle, its participants and its records', () =>
  as('authenticated', admin, async () => {
    const battle = await one(`select * from public.save_battle(null, $1, $2, $3)`, [battleFields(), ids.emcees.slice(0, 2), [ids.emcees[0]]])
    ids.battle = battle.id
    equal(battle.slug, 'loonie-vs-abra', 'slug')
    equal(battle.youtube_id, 'abcdefghijk', 'youtube_id')
    const records = (await db.query(`select participant_id, winner, league_id from public.battle_records where battle_id = $1 order by winner desc`, [ids.battle])).rows
    equal(records.map((r) => [r.participant_id, r.winner, r.league_id]), [[ids.emcees[0], true, ids.league], [ids.emcees[1], false, ids.league]], 'records')
    await rejects(db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields({ name: 'LOONIE VS ABRA ' }), ids.emcees.slice(0, 2), [ids.emcees[0]]]), 'battle_name_taken')
  }),
)

await check('save_battle updates only what it is given', () =>
  as('authenticated', admin, async () => {
    await db.query(`select public.save_battle($1, $2, $3, $4)`, [ids.battle, JSON.stringify({ hashtags: ['ahon'] }), ids.emcees.slice(0, 2), [ids.emcees[1]]])
    const battle = await one(`select name, hashtags, youtube_id from public.battles where id = $1`, [ids.battle])
    equal([battle.name, battle.hashtags, battle.youtube_id], ['Loonie vs Abra', ['ahon'], 'abcdefghijk'], 'battle')
    equal((await one(`select emcee_id from public.battle_emcees where battle_id = $1 and is_winner`, [ids.battle])).emcee_id, ids.emcees[1], 'winner')
  }),
)

await check('a two-on-two battle and a promo battle', () =>
  as('authenticated', admin, async () => {
    await db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields({ name: 'Tag team', type: 'TWO_VS_TWO', youtube_video_urls: ['https://www.youtube.com/watch?v=bbbbbbbbbbb'] }), ids.emcees.slice(0, 4), ids.emcees.slice(0, 2)])
    await db.query(`select public.save_battle(null, $1, $2, $3)`, [battleFields({ name: 'Promo', promo: true, youtube_video_urls: ['https://www.youtube.com/watch?v=ccccccccccc'] }), ids.emcees.slice(4, 6), []])
  }),
)

await check('emcee_stats and emcee_records match the API shape', async () => {
  const stats = (await one(`select public.emcee_stats($1) as s`, [ids.emcees[0]])).s
  equal(stats.overall, { wins: 1, losses: 1, total: 2, winRate: 50 }, 'overall')
  equal(stats.byType.ONE_VS_ONE, { wins: 0, losses: 1, total: 1, winRate: 0 }, 'byType 1v1')
  equal(stats.byType.TWO_VS_TWO, { wins: 1, losses: 0, total: 1, winRate: 100 }, 'byType 2v2')
  equal(stats.byLeague.map((l) => [l.leagueId, l.leagueName]), [[ids.league, 'FlipTop']], 'byLeague')
  const promoEmcee = (await one(`select public.emcee_stats($1) as s`, [ids.emcees[4]])).s
  equal(promoEmcee.overall.total, 0, 'promo battles do not count')
  const records = (await db.query(`select * from public.emcee_records($1) order by emcee_id`, [[ids.emcees[0], ids.emcees[1]]])).rows
  equal(records.length, 2, 'records rows')
})

await check('save_battle_verses stores lines and keeps battle_lines in step', async () => {
  const verses = [
    { id: 1, uid: 'vln_1', timestamp: 1.5, roundNumber: 1, speaker: 'Loonie', text: 'Unang linya ng tugma' },
    { id: 2, uid: 'vln_2', timestamp: 4, roundNumber: 1, speaker: 'Loonie', text: 'Pangalawang bara' },
  ]
  const groups = [{ id: 'vgr_a', roundNumber: 1, speaker: 'Loonie', startLineId: 1, endLineId: 2, label: 'Opening', techniques: ['multis'] }]
  const references = [{ scope: 'line', kind: 'highlight-emcee', lineId: 1, lineUid: 'vln_1', targetEmceeId: ids.emcees[1] }]
  await as('authenticated', admin, async () => {
    await db.query(`select public.save_battle_verses($1, $2, $3, $4, $5)`, [ids.battle, JSON.stringify(verses), '[]', JSON.stringify(groups), JSON.stringify(references)])
    equal((await one(`select status from public.battles where id = $1`, [ids.battle])).status, 'IN_PROGRESS', 'status')
    equal((await one(`select count(*)::int as n from public.verse_groups where battle_id = $1`, [ids.battle])).n, 1, 'groups')
    equal((await one(`select count(*)::int as n from public.verse_references where source_battle_id = $1`, [ids.battle])).n, 1, 'references')
  })
  const lines = (await db.query(`select line_id, text from public.battle_lines where battle_id = $1 order by line_id`, [ids.battle])).rows
  equal(lines.length, 2, 'lines')
  await as('authenticated', admin, async () => {
    await db.query(`select public.save_battle_verses($1, $2)`, [ids.battle, JSON.stringify(verses.slice(0, 1))])
    equal((await one(`select count(*)::int as n from public.verse_groups where battle_id = $1`, [ids.battle])).n, 1, 'groups untouched by null')
  })
  equal((await one(`select count(*)::int as n from public.battle_lines where battle_id = $1`, [ids.battle])).n, 1, 'lines replaced')
  const hit = await one(`select battle_id from public.battle_lines where to_tsvector('simple', speaker || ' ' || text) @@ plainto_tsquery('simple', 'tugma')`)
  equal(hit?.battle_id, ids.battle, 'full-text hit')
})

await check('a plain user cannot save verses', () =>
  as('authenticated', fan, async () => {
    // RLS hides the row from the update, so the function reports it missing.
    await rejects(db.query(`select public.save_battle_verses($1, '[]')`, [ids.battle]), 'battle_not_found')
  }),
)

await check('an admin cannot delete a battle, a superadmin can', async () => {
  await as('authenticated', admin, async () => {
    await db.query(`delete from public.battles where id = $1`, [ids.battle])
  })
  equal((await one(`select count(*)::int as n from public.battles where id = $1`, [ids.battle])).n, 1, 'still there')
  await as('authenticated', superadmin, async () => {
    await db.query(`delete from public.battles where id = $1`, [ids.battle])
  })
  equal((await one(`select count(*)::int as n from public.battle_lines where battle_id = $1`, [ids.battle])).n, 0, 'lines cascade')
})

await check('annotations: signed-in users write as themselves', async () => {
  await db.query(`update public.battles set verses = '[{"id":1,"uid":"vln_x","timestamp":1,"roundNumber":1,"speaker":"A","text":"Nice line"}]' where id = (select id from public.battles order by id limit 1)`)
  const line = await one(`select battle_id, uid, line_id from public.battle_lines where uid = 'vln_x'`)
  await as('authenticated', fan, async () => {
    await db.query(`insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body, created_by) values ($1, $2, $3, 0, 4, 'Nice', $4)`, [line.battle_id, line.uid, line.line_id, fan])
    const spoof = await one(`insert into public.line_annotations (battle_id, line_uid, line_id, start_index, end_index, body, created_by) values ($1, $2, $3, 0, 4, 'Spoof', $4) returning created_by`, [line.battle_id, line.uid, line.line_id, admin])
    equal(spoof.created_by, fan, 'created_by is forced to the caller')
  })
})

// Seed the inbox as service_role (what the submit edge function uses) so the
// read checks below can actually see a leak: an empty table hides nothing.
const inbox = await as('service_role', null, async () => ({
  contact: (await one(`insert into public.contacts (first_name, last_name, email, concern, ip_address) values ('Juan', 'Cruz', 'juan@example.com', 'Hello', '192.0.2.10') returning id`)).id,
  feedback: (await one(`insert into public.feedbacks (page, page_id, content, ip_address, created_by) values ('battle', 'btl_x', 'Typo in round 2', '192.0.2.10', $1) returning id`, [admin])).id,
}))
const inboxRows = async () => [
  (await db.query(`select id from public.contacts where id = $1`, [inbox.contact])).rows.length,
  (await db.query(`select id from public.feedbacks where id = $1`, [inbox.feedback])).rows.length,
]

await check('anon reads public content but not the inbox', () =>
  as('anon', null, async () => {
    if ((await db.query(`select id from public.battles`)).rows.length === 0) throw new Error('no battles visible')
    equal(await inboxRows(), [0, 0], 'anon sees [contacts, feedbacks]')
    equal((await db.query(`select type from public.site_settings`)).rows.length, 4, 'site settings')
  }),
)

await check('a plain user cannot read the inbox or other users feedback', () =>
  as('authenticated', fan, async () => equal(await inboxRows(), [0, 0], 'fan sees [contacts, feedbacks]')),
)

await check('an admin reads the inbox', () =>
  as('authenticated', admin, async () => equal(await inboxRows(), [1, 1], 'admin sees [contacts, feedbacks]')),
)

await check('storage: admins write images, no one writes avatars', async () => {
  await as('authenticated', admin, () => db.query(`insert into storage.objects (bucket_id, name) values ('images', 'emcee/loonie.webp')`))
  await as('authenticated', fan, () => rejects(db.query(`insert into storage.objects (bucket_id, name) values ('images', 'emcee/x.webp')`), 'row-level security'))
  await as('authenticated', fan, () => rejects(db.query(`insert into storage.objects (bucket_id, name) values ('avatars', '${fan}/me.webp')`), 'row-level security'))
})

await check('the avatars bucket and the creators table are gone', async () => {
  equal((await db.query(`select id from storage.buckets where id = 'avatars'`)).rows.length, 0, 'avatars bucket')
  equal((await db.query(`select id from storage.buckets where id = 'images'`)).rows.length, 1, 'images bucket')
  equal((await one(`select to_regclass('public.creators') as t`)).t, null, 'creators table')
  equal((await db.query(`select policyname from pg_policies where schemaname = 'storage' and policyname like 'avatars:%'`)).rows.length, 0, 'avatars policies')
})

const extraChecks = join(dirname(fileURLToPath(import.meta.url)), 'migration-checks')
for (const file of readdirSync(extraChecks).filter((name) => name.endsWith('.mjs')).sort()) {
  const module = await import(pathToFileURL(join(extraChecks, file)).href)
  await module.default({ db, as, check, rejects, equal, one, users: { superadmin, admin, fan } })
}

if (failures > 0) {
  console.error(`${failures} check(s) failed`)
  process.exit(1)
}
console.log('all migration checks passed')
