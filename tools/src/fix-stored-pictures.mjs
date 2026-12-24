// Repair pictures in the `images` bucket (issue #64):
// - a file stored with less than the one-year cache lifetime gets it;
// - a file whose name states a wrong size (--w=1440--h=1800) moves to a name
//   with its real size, and the records that use it get the new address.
// Safe to run again; it only touches files that are wrong.
//
//   npm run fix:stored-pictures -w battlerapph-tools         # list only
//   npm run fix:stored-pictures -w battlerapph-tools -- run
//
// The CDN may show the old lifetime for up to an hour afterwards.
// tools/.env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from '@supabase/supabase-js'
import { correctedName, pictureSize } from './picture-size.mjs'

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: secret } = process.env
if (!url || !secret) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in tools/.env')
  process.exit(1)
}
const apply = process.argv.slice(2).includes('run')
const db = createClient(url, secret, {
  auth: { persistSession: false },
  // Lets a file be copied onto itself; supabase-js has no option for it.
  global: { headers: { 'x-upsert': 'true' } },
})
const bucket = db.storage.from('images')

const LIFETIME = 'max-age=31536000'
const WORKERS = 6
const PAGE = 1000
const COPIES = ['card_image', 'face_image']
const TABLES = {
  battles: ['image'],
  emcees: ['image', 'image_source', ...COPIES],
  events: ['image', 'image_source', 'card_image'],
  founders: ['image', 'image_source'],
  leagues: ['image', 'image_source'],
  locations: ['image', 'image_source', 'card_image'],
  profiles: ['image'],
  reppins: ['image', 'image_source'],
  tournaments: ['image', 'image_source'],
}

async function listFiles(folder = '') {
  const files = []
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await bucket.list(folder, { limit: PAGE, offset })
    if (error) throw error
    for (const entry of data) {
      const name = folder ? `${folder}/${entry.name}` : entry.name
      if (entry.id === null) files.push(...(await listFiles(name)))
      else files.push({ name, lifetime: entry.metadata?.cacheControl, type: entry.metadata?.mimetype })
    }
    if (data.length < PAGE) return files
  }
}

async function listRows() {
  const rows = []
  for (const [table, columns] of Object.entries(TABLES)) {
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await db
        .from(table)
        .select(['id', ...columns].join(', '))
        .order('id')
        .range(offset, offset + PAGE - 1)
      if (error) throw error
      rows.push(...data.map((row) => ({ table, columns, row })))
      if (data.length < PAGE) break
    }
  }
  return rows
}

async function inParallel(items, work) {
  const queue = [...items]
  let failed = 0
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      try {
        await work(item)
      } catch (error) {
        failed += 1
        console.log(`  ${item.name}: ${error.message}`)
      }
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))
  return failed
}

async function readSize({ name }) {
  const { data, error } = await bucket.download(name)
  if (error) throw error
  const size = pictureSize(Buffer.from(await data.arrayBuffer()))
  if (!size) throw new Error('could not read its size')
  return size
}

async function store(file, target) {
  const { error } = await bucket.copy(file.name, target, {
    copyMetadata: false,
    metadata: { cacheControl: LIFETIME, mimetype: file.type },
  })
  if (error) throw error
  const { data, error: unread } = await bucket.info(target)
  if (unread) throw unread
  if (data.cacheControl !== LIFETIME || data.contentType !== file.type) {
    throw new Error(`stored as ${data.contentType}, ${data.cacheControl}`)
  }
}

const publicUrl = (name) => bucket.getPublicUrl(name).data.publicUrl

async function update(table, row, values) {
  let query = db.from(table).update(values).eq('id', row.id)
  query = row.image === null ? query.is('image', null) : query.eq('image', row.image)
  const { data, error } = await query.select('id')
  if (error) throw error
  if (data.length === 0) throw new Error(`${table} ${row.id} changed meanwhile, run this again`)
}

async function repoint({ table, columns, row }, from, to) {
  const values = {}
  for (const column of columns) {
    if (row[column]?.includes(from)) values[column] = row[column].replace(from, to)
  }
  await update(table, row, values)
  // The database clears the small copies when the picture changes; these still show the same one.
  const copies = Object.fromEntries(
    COPIES.filter((column) => row[column]).map((column) => [column, values[column] ?? row[column]])
  )
  if (Object.keys(copies).length > 0) await update(table, { ...row, ...values }, copies)
}

const files = await listFiles()
const rows = await listRows()
const usersOf = (name) =>
  rows.filter(({ columns, row }) => columns.some((column) => row[column]?.includes(publicUrl(name))))

let failed = await inParallel(
  files.filter(({ name }) => /--w=\d+--h=\d+/.test(name)),
  async (file) => {
    file.corrected = correctedName(file.name, await readSize(file))
  }
)
const misnamed = files.filter(({ corrected }) => corrected)
const shortLived = files.filter(({ lifetime, corrected }) => lifetime !== LIFETIME && !corrected)

console.log(`${files.length} files: ${shortLived.length} with a short lifetime, ${misnamed.length} with a wrong size in the name`)
for (const { name, corrected } of misnamed) {
  const users = usersOf(name).map(({ table, row }) => `${table} ${row.id}`)
  console.log(`  ${name} -> ${corrected} (${users.join(', ') || 'unused'})`)
}

if (apply) {
  failed += await inParallel(shortLived, (file) => store(file, file.name))
  failed += await inParallel(misnamed, async (file) => {
    await store(file, file.corrected)
    for (const user of usersOf(file.name)) {
      await repoint(user, publicUrl(file.name), publicUrl(file.corrected))
    }
    const { error } = await bucket.remove([file.name])
    if (error) throw error
  })
  console.log(`done, ${failed} failed`)
} else {
  console.log('Nothing changed; add `run` to apply.')
}
if (failed > 0) process.exitCode = 1
