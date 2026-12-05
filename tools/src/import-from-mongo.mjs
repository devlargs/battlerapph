// One-time copy of the Mongo database the NestJS API used into Supabase.
//
//   node --env-file=.env src/import-from-mongo.mjs [--copy-images] [--dry-run]
//
// .env (tools/.env, gitignored):
//   MONGO_CONNECTION_URI       the old database
//   SUPABASE_URL               https://<ref>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  service role key (bypasses RLS; never commit it)
//   AWS_CLOUDFRONT_URL         base URL the API built image links from
//
// Safe to re-run: every row is upserted on its id, and users are matched by
// email. Ids keep their Mongo values (btl_…, emc_…), so links keep working.
// Passwords keep working too: the bcrypt hashes move into Supabase Auth.
// --copy-images downloads each picture from CloudFront and re-uploads it to
// the `images` bucket under the same key, then stores the Supabase URL.

import { createClient } from '@supabase/supabase-js'
import { MongoClient } from 'mongodb'

const args = new Set(process.argv.slice(2))
const dryRun = args.has('--dry-run')
const copyImages = args.has('--copy-images')

const env = (name, required = true) => {
  const value = process.env[name]
  if (required && !value) {
    console.error(`${name} is not set`)
    process.exit(1)
  }
  return value
}

const mongoUri = env('MONGO_CONNECTION_URI')
const supabaseUrl = env('SUPABASE_URL')
const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY')
const cloudfront = (env('AWS_CLOUDFRONT_URL', false) ?? '').replace(/\/$/, '')

const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
const mongo = new MongoClient(mongoUri)

const userIdByLegacyId = new Map()
const imageCache = new Map()

const iso = (value) => (value ? new Date(value).toISOString() : null)
const text = (value) => (typeof value === 'string' && value.trim() !== '' ? value : null)
const list = (value) => (Array.isArray(value) ? value.filter((item) => item !== null && item !== undefined) : [])
const ref = (value) => {
  if (!value) return null
  if (typeof value === 'string') return value
  if (typeof value === 'object' && value._id) return String(value._id)
  return String(value)
}
const userRef = (value) => userIdByLegacyId.get(ref(value)) ?? null

function audit(doc) {
  return {
    created_by: userRef(doc.createdBy),
    updated_by: userRef(doc.updatedBy),
    created_at: iso(doc.createdAt) ?? new Date().toISOString(),
    updated_at: iso(doc.updatedAt) ?? iso(doc.createdAt) ?? new Date().toISOString(),
  }
}

function legacyImageUrl(key) {
  if (!key) return null
  if (/^https?:\/\//.test(key)) return key
  if (!cloudfront) return key
  return `${cloudfront}/${key.replace(/^\//, '')}`
}

function storageKey(url) {
  try {
    const path = new URL(url).pathname.replace(/^\//, '')
    return decodeURIComponent(path) || null
  } catch {
    return null
  }
}

async function image(value) {
  const url = legacyImageUrl(text(value))
  if (!url || !copyImages || url.includes('.supabase.co/')) return url
  if (imageCache.has(url)) return imageCache.get(url)
  const key = storageKey(url)
  let result = url
  if (key) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const bytes = new Uint8Array(await response.arrayBuffer())
      const contentType = response.headers.get('content-type') ?? 'image/webp'
      if (!dryRun) {
        const { error } = await supabase.storage.from('images').upload(key, bytes, { contentType, upsert: true })
        if (error) throw error
      }
      result = supabase.storage.from('images').getPublicUrl(key).data.publicUrl
    } catch (error) {
      console.warn(`  kept ${url}: ${error.message}`)
    }
  }
  imageCache.set(url, result)
  return result
}

async function collection(db, ...names) {
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name))
  const name = names.find((candidate) => existing.has(candidate))
  if (!name) {
    console.log(`  (no ${names[0]} collection)`)
    return []
  }
  return db.collection(name).find({}).toArray()
}

async function upsert(table, rows, onConflict = 'id', batchSize = 200) {
  if (rows.length === 0) return
  if (dryRun) {
    console.log(`  would upsert ${rows.length} ${table}`)
    return
  }
  for (let start = 0; start < rows.length; start += batchSize) {
    const chunk = rows.slice(start, start + batchSize)
    await upsertChunk(table, chunk, onConflict)
  }
  console.log(`  ${rows.length} ${table}`)
}

async function upsertChunk(table, chunk, onConflict, attempt = 1) {
  const { error } = await supabase.from(table).upsert(chunk, { onConflict })
  if (!error) return
  if (!/statement timeout/i.test(error.message) || attempt > 3) throw new Error(`${table}: ${error.message}`)
  if (chunk.length > 1) {
    for (const row of chunk) await upsertChunk(table, [row], onConflict, attempt)
    return
  }
  await new Promise((resolve) => setTimeout(resolve, 2000 * attempt))
  await upsertChunk(table, chunk, onConflict, attempt + 1)
}

async function replaceLinks(table, parentColumn, parentIds, rows) {
  if (dryRun) {
    console.log(`  would replace ${rows.length} ${table}`)
    return
  }
  for (let start = 0; start < parentIds.length; start += 50) {
    const { error } = await supabase.from(table).delete().in(parentColumn, parentIds.slice(start, start + 50))
    if (error) throw new Error(`${table}: ${error.message}`)
  }
  for (let start = 0; start < rows.length; start += 200) {
    const { error } = await supabase.from(table).insert(rows.slice(start, start + 200))
    if (error) throw new Error(`${table}: ${error.message}`)
  }
  if (rows.length > 0) console.log(`  ${rows.length} ${table}`)
}

async function mapAll(docs, fn) {
  const out = []
  for (const doc of docs) out.push(await fn(doc))
  return out
}

async function importUsers(db) {
  const users = await collection(db, 'users')
  const existingByEmail = new Map()
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw error
    for (const user of data.users) existingByEmail.set(user.email?.toLowerCase(), user.id)
    if (data.users.length < 1000) break
  }

  for (const user of users) {
    const email = String(user.emailAddress ?? '').trim().toLowerCase()
    if (!email) continue
    let id = existingByEmail.get(email)
    if (!id && !dryRun) {
      const isBcrypt = typeof user.password === 'string' && /^\$2[aby]\$/.test(user.password)
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        email_confirm: true,
        ...(isBcrypt ? { password_hash: user.password } : {}),
        user_metadata: { first_name: user.firstName ?? '', last_name: user.lastName ?? '' },
      })
      if (error) {
        console.warn(`  skipped user ${email}: ${error.message}`)
        continue
      }
      id = data.user.id
    }
    if (!id) continue
    userIdByLegacyId.set(String(user._id), id)
  }

  const profiles = await mapAll(
    users.filter((user) => userIdByLegacyId.has(String(user._id))),
    async (user) => ({
      id: userIdByLegacyId.get(String(user._id)),
      legacy_id: String(user._id),
      email: String(user.emailAddress).trim().toLowerCase(),
      username: text(user.username) ?? `user${String(user._id).slice(-6)}`,
      first_name: text(user.firstName),
      last_name: text(user.lastName),
      image: await image(user.image),
      image_blur_hash: text(user.imageBlurHash),
      role: ['user', 'admin', 'superadmin'].includes(user.role) ? user.role : 'user',
      signed_in_via: ['DEFAULT', 'GOOGLE', 'REDDIT', 'FACEBOOK'].includes(user.signedInVia) ? user.signedInVia : 'DEFAULT',
      ip_address: text(user.ipAddress),
      created_at: iso(user.createdAt) ?? new Date().toISOString(),
    }),
  )
  await upsert('profiles', profiles)
}

async function run() {
  await mongo.connect()
  const db = mongo.db()
  console.log(`importing from ${db.databaseName}${dryRun ? ' (dry run)' : ''}${copyImages ? ' with images' : ''}`)

  console.log('users')
  await importUsers(db)

  console.log('founders')
  const founders = await collection(db, 'founders')
  await upsert('founders', await mapAll(founders, async (doc) => ({
    id: String(doc._id), alias: doc.alias, slug: text(doc.slug), first_name: text(doc.firstName), last_name: text(doc.lastName),
    image: await image(doc.image), image_source: text(doc.imageSource), image_blur_hash: text(doc.imageBlurHash),
    facebook: text(doc.facebook), instagram: text(doc.instagram), twitter: text(doc.twitter), website: text(doc.website),
    ...audit(doc),
  })))

  console.log('leagues')
  const leagues = await collection(db, 'leagues')
  await upsert('leagues', await mapAll(leagues, async (doc) => ({
    id: String(doc._id), name: doc.name, slug: text(doc.slug), about: text(doc.about), facebook: text(doc.facebook),
    instagram: text(doc.instagram), twitter: text(doc.twitter), website: text(doc.website), image: await image(doc.image),
    image_blur_hash: text(doc.imageBlurHash), image_source: text(doc.imageSource), is_complete: Boolean(doc.isComplete),
    ...audit(doc),
  })))
  const founderIds = new Set(founders.map((doc) => String(doc._id)))
  await replaceLinks('league_founders', 'league_id', leagues.map((doc) => String(doc._id)), leagues.flatMap((doc) =>
    list(doc.founder).map(ref).filter((id) => founderIds.has(id)).map((founderId, position) => ({ league_id: String(doc._id), founder_id: founderId, position })),
  ))

  console.log('locations')
  const locations = await collection(db, 'locations')
  await upsert('locations', await mapAll(locations, async (doc) => ({
    id: String(doc._id), name: doc.name, slug: text(doc.slug), address: doc.address ?? '', email: text(doc.email),
    phone: text(doc.phone), google_embed_url: text(doc.googleEmbedUrl), province: text(doc.province), region: text(doc.region),
    image: await image(doc.image), image_blur_hash: text(doc.imageBlurHash), image_source: text(doc.imageSource),
    is_complete: Boolean(doc.isComplete), ...audit(doc),
  })))

  console.log('events')
  const events = await collection(db, 'events')
  await upsert('events', await mapAll(events, async (doc) => ({
    id: String(doc._id), name: doc.name, slug: text(doc.slug), location_id: ref(doc.location), league_id: ref(doc.league),
    date: iso(doc.date), image: await image(doc.image), image_blur_hash: text(doc.imageBlurHash), image_source: text(doc.imageSource),
    is_complete: Boolean(doc.isComplete), ...audit(doc),
  })))

  console.log('reppins, techniques, judges, creators')
  const reppins = await collection(db, 'reppins')
  await upsert('reppins', await mapAll(reppins, async (doc) => ({
    id: String(doc._id), name: doc.name, slug: text(doc.slug), image: await image(doc.image),
    image_blur_hash: text(doc.imageBlurHash), image_source: text(doc.imageSource), ...audit(doc),
  })))
  const techniques = await collection(db, 'techniques')
  await upsert('techniques', techniques.map((doc) => ({ id: String(doc._id), name: doc.name, slug: text(doc.slug), ...audit(doc) })))
  await upsert('judges', (await collection(db, 'judges')).map((doc) => ({ id: String(doc._id), name: doc.name, slug: text(doc.slug), ...audit(doc) })))
  await upsert('creators', await mapAll(await collection(db, 'creators'), async (doc) => ({
    id: String(doc._id), first_name: doc.firstName ?? '', last_name: doc.lastName ?? '', description: text(doc.description),
    title: list(doc.title), image: await image(doc.image), image_blur_hash: text(doc.imageBlurHash), ...audit(doc),
  })))

  console.log('emcees')
  const emcees = await collection(db, 'emcees')
  await upsert('emcees', await mapAll(emcees, async (doc) => ({
    id: String(doc._id), alias: doc.alias, slug: text(doc.slug), first_name: text(doc.firstName), last_name: text(doc.lastName),
    short_description: text(doc.shortDescription), long_description: text(doc.longDescription),
    other_aliases: list(doc.otherAliases), accolades: list(doc.accolades),
    hometown: list(doc.hometown).map((h) => ({ city: h.city ?? null, province: h.province ?? '', region: h.region ?? '' })),
    facebook: text(doc.facebook), instagram: text(doc.instagram), twitter: text(doc.twitter), youtube: text(doc.youtube),
    spotify: text(doc.spotify), image: await image(doc.image), image_blur_hash: text(doc.imageBlurHash),
    image_source: text(doc.imageSource), is_complete: Boolean(doc.isComplete), ...audit(doc),
  })))
  const emceeIds = emcees.map((doc) => String(doc._id))
  const reppinIds = new Set(reppins.map((doc) => String(doc._id)))
  const techniqueIds = new Set(techniques.map((doc) => String(doc._id)))
  await replaceLinks('emcee_reppins', 'emcee_id', emceeIds, emcees.flatMap((doc) =>
    [...new Set(list(doc.reppin).map(ref))].filter((id) => reppinIds.has(id)).map((reppinId, position) => ({ emcee_id: String(doc._id), reppin_id: reppinId, position })),
  ))
  await replaceLinks('emcee_techniques', 'emcee_id', emceeIds, emcees.flatMap((doc) =>
    [...new Set(list(doc.techniques).map(ref))].filter((id) => techniqueIds.has(id)).map((techniqueId, position) => ({ emcee_id: String(doc._id), technique_id: techniqueId, position })),
  ))

  console.log('battles')
  const battles = await collection(db, 'battles')
  const knownEmcees = new Set(emceeIds)
  await upsert('battles', await mapAll(battles, async (doc) => ({
    id: String(doc._id), name: doc.name, slug: text(doc.slug), type: doc.type, promo: Boolean(doc.promo), event_id: ref(doc.event),
    youtube_video_urls: list(doc.youtubeVideoUrls), youtube_id: text(doc.youtubeId), youtube_views: Number(doc.youtubeViews ?? 0),
    youtube_likes: Number(doc.youtubeLikes ?? 0), image: await image(doc.image), image_blur_hash: text(doc.imageBlurHash),
    hashtags: list(doc.hashtags), verse: text(doc.verse),
    verses: Array.isArray(doc.verses) ? doc.verses.map((line) => ({
      id: line.id, uid: line.uid ?? null, timestamp: line.timestamp ?? 0, roundNumber: line.roundNumber ?? null,
      speaker: line.speaker ?? '', text: line.text ?? '',
    })) : null,
    rhyme_tags: Array.isArray(doc.rhymeTags) ? doc.rhymeTags.map((tag) => ({
      id: tag.id, lineId: tag.lineId, syllables: list(tag.syllables).map((s) => ({ word: s.word, color: s.color, start: s.start, end: s.end })),
    })) : null,
    judging: list(doc.judging).map((entry) => ({ judgeId: entry.judgeId, content: entry.content ?? '', votedFor: list(entry.votedFor) })),
    status: ['EMPTY', 'IN_PROGRESS', 'PUBLISHED'].includes(doc.status) ? doc.status : 'EMPTY',
    is_complete: Boolean(doc.isComplete), verse_is_complete: Boolean(doc.verseIsComplete), ...audit(doc),
  })), 'id', 10)
  await replaceLinks('battle_emcees', 'battle_id', battles.map((doc) => String(doc._id)), battles.flatMap((doc) => {
    const winners = new Set(list(doc.winners).map(ref))
    return [...new Set(list(doc.emcees).map(ref))]
      .filter((id) => knownEmcees.has(id))
      .map((emceeId, position) => ({ battle_id: String(doc._id), emcee_id: emceeId, position, is_winner: winners.has(emceeId) }))
  }))
  const battleIds = new Set(battles.map((doc) => String(doc._id)))

  console.log('verse groups, references, annotations, featured battles')
  await upsert('verse_groups', (await collection(db, 'verse_groups', 'versegroups')).filter((doc) => battleIds.has(doc.battleId)).map((doc) => ({
    id: String(doc._id), battle_id: doc.battleId, round_number: doc.roundNumber ?? 0, speaker: doc.speaker ?? '',
    start_line_id: doc.startLineId, end_line_id: doc.endLineId, start_line_uid: text(doc.startLineUid), end_line_uid: text(doc.endLineUid),
    label: text(doc.label), explanation: text(doc.explanation), techniques: list(doc.techniques), ...audit(doc),
  })))
  await upsert('verse_references', (await collection(db, 'verse_references', 'versereferences')).filter((doc) => battleIds.has(doc.sourceBattleId)).map((doc) => ({
    id: String(doc._id), source_battle_id: doc.sourceBattleId, scope: doc.scope, kind: doc.kind, line_id: doc.lineId ?? null,
    line_uid: text(doc.lineUid), verse_group_id: text(doc.verseGroupId), start_index: doc.start ?? null, end_index: doc.end ?? null,
    target_line_id: doc.targetLineId ?? null, target_line_uid: text(doc.targetLineUid), target_verse_group_id: text(doc.targetVerseGroupId),
    target_emcee_id: text(doc.targetEmceeId), target_league_id: text(doc.targetLeagueId), target_battle_id: text(doc.targetBattleId),
    target_event_id: text(doc.targetEventId), external_label: text(doc.externalLabel), external_url: text(doc.externalUrl), ...audit(doc),
  })))
  await upsert('line_annotations', (await collection(db, 'lineannotations', 'line_annotations')).filter((doc) => battleIds.has(doc.battleId) && userRef(doc.createdBy)).map((doc) => ({
    id: String(doc._id), battle_id: doc.battleId, line_uid: doc.lineUid, line_id: doc.lineId, start_index: doc.start, end_index: doc.end,
    body: doc.body, ...audit(doc),
  })))
  await upsert('featured_battles', (await collection(db, 'featuredbattles', 'featured_battles')).filter((doc) => battleIds.has(ref(doc.battle))).map((doc) => ({
    id: String(doc._id), month_year: doc.monthYear, battle_id: ref(doc.battle), ...audit(doc),
  })))

  console.log('contacts, feedback, site settings')
  await upsert('contacts', (await collection(db, 'contacts')).map((doc) => ({
    id: String(doc._id), first_name: doc.firstName ?? '', last_name: doc.lastName ?? '', email: doc.emailAddress ?? '',
    concern: doc.concern ?? '', archived: Boolean(doc.archived), ip_address: text(doc.ipAddress), ...audit(doc),
  })))
  await upsert('feedbacks', (await collection(db, 'feedbacks')).map((doc) => ({
    id: String(doc._id), page: doc.page, page_id: doc.pageId, content: doc.content ?? '', field: doc.field ?? null,
    ip_address: doc.ipAddress ?? '', status: doc.status ?? 'pending', ...audit(doc),
  })))
  await upsert('site_settings', (await collection(db, 'sitesettings', 'site_settings')).map((doc) => ({
    type: doc.type, content: doc.content ?? '', ...audit(doc),
  })), 'type')

  console.log('done')
}

run()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongo.close())
