// Make the small webp copies the website uses for emcee pictures and event
// posters that have none: a 160 px square face and a 480 px card for an emcee,
// a 480 px card for an event. Safe to run again; it only fills in what is missing.
//
// Pictures hosted on other sites (most emcee portraits are on fliptop.com.ph)
// are skipped unless you add `external`, because that copies someone else's
// pictures into our storage. It stores the copies only, never the original.
//
//   npm run backfill:picture-copies -w battlerapph-tools                  # count only
//   npm run backfill:picture-copies -w battlerapph-tools -- run           # pictures in our bucket
//   npm run backfill:picture-copies -w battlerapph-tools -- run external  # other sites too
//
// Needs `cwebp` on the PATH (macOS: brew install webp; Windows: Google's
// libwebp download). tools/.env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { createClient } from '@supabase/supabase-js'

const run = promisify(execFile)
const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: secret } = process.env
if (!url || !secret) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in tools/.env')
  process.exit(1)
}
const args = process.argv.slice(2)
const db = createClient(url, secret, { auth: { persistSession: false } })
const bucket = db.storage.from('images')
const ownPictures = `${url}/storage/v1/object/public/images/`

const CARD = { column: 'card_image', label: 'card', size: 480 }
const FACE = { column: 'face_image', label: 'face', size: 160, square: true }
const SETS = [
  { table: 'emcees', entity: 'emcee', copies: [CARD, FACE] },
  { table: 'events', entity: 'event', copies: [CARD] },
]
const QUALITY = '80'
const WORKERS = 6

/** The EXIF orientation of a JPEG (1 is upright), which cwebp ignores. */
function jpegOrientation(bytes) {
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== 0xffd8) return 1
  for (let at = 2; at + 4 <= bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda; ) {
    const length = bytes.readUInt16BE(at + 2)
    if (bytes[at + 1] === 0xe1 && bytes.toString('latin1', at + 4, at + 10) === 'Exif\0\0') {
      const tiff = bytes.subarray(at + 10, at + 2 + length)
      const little = tiff.toString('latin1', 0, 2) === 'II'
      const u16 = (offset) => (little ? tiff.readUInt16LE(offset) : tiff.readUInt16BE(offset))
      const start = little ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4)
      for (let entry = 0; entry < u16(start); entry += 1) {
        const offset = start + 2 + entry * 12
        if (u16(offset) === 0x0112) return u16(offset + 8)
      }
      return 1
    }
    at += 2 + length
  }
  return 1
}

async function pictureSize(file, scratch) {
  const { stderr } = await run('cwebp', ['-q', '0', '-m', '0', file, '-o', scratch])
  const match = /Dimension:\s*(\d+) x (\d+)/.exec(stderr)
  if (!match) throw new Error('cwebp did not report its size')
  return { width: Number(match[1]), height: Number(match[2]) }
}

async function encode(file, output, { width, height }, { size, square }) {
  const side = Math.min(width, height)
  const area = square ? { width: side, height: side } : { width, height }
  const crop = square
    ? ['-crop', Math.floor((width - side) / 2), Math.floor((height - side) / 2), side, side]
    : []
  const ratio = Math.min(1, size / Math.max(area.width, area.height))
  const target = {
    width: Math.max(1, Math.round(area.width * ratio)),
    height: Math.max(1, Math.round(area.height * ratio)),
  }
  const options = ['-quiet', '-q', QUALITY, '-m', '6', ...crop, '-resize', target.width, target.height]
  await run('cwebp', [...options.map(String), file, '-o', output])
  return { body: await readFile(output), ...target }
}

async function fillIn(job, folder) {
  const { table, entity, copies, row, picture } = job
  const response = await fetch(picture, { signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (jpegOrientation(bytes) !== 1) throw new Error('rotated photo, save it again in the admin console')
  const file = join(folder, row.id)
  await writeFile(file, bytes)
  const size = await pictureSize(file, `${file}.size.webp`)

  const values = {}
  const uploaded = []
  let stored = 0
  try {
    for (const copy of copies.filter(({ column }) => !row[column])) {
      const { body, width, height } = await encode(file, `${file}.${copy.label}.webp`, size, copy)
      const path = `${entity}/${row.slug || entity}-${copy.label}-${Date.now()}--w=${width}--h=${height}.webp`
      const { error } = await bucket.upload(path, body, { contentType: 'image/webp', cacheControl: '31536000' })
      if (error) throw error
      uploaded.push(path)
      values[copy.column] = bucket.getPublicUrl(path).data.publicUrl
      stored += body.length
    }
    const column = row.image?.trim() ? 'image' : 'image_source'
    const { data, error } = await db.from(table).update(values).eq('id', row.id).eq(column, row[column]).select('id')
    if (error) throw error
    if (data.length === 0) throw new Error('the picture changed meanwhile, run this again')
  } catch (error) {
    if (uploaded.length > 0) await bucket.remove(uploaded)
    throw error
  }
  return { original: bytes.length, stored }
}

const jobs = []
for (const { table, entity, copies } of SETS) {
  const columns = copies.map(({ column }) => column)
  const { data, error } = await db
    .from(table)
    .select(['id', 'slug', 'image', 'image_source', ...columns].join(', '))
    .or(columns.map((column) => `${column}.is.null`).join(','))
    .order('id')
    .limit(1000)
  if (error) throw error
  const missing = data
    .map((row) => ({ table, entity, copies, row, picture: row.image?.trim() || row.image_source?.trim() }))
    .filter(({ picture }) => picture)
  const own = missing.filter(({ picture }) => picture.startsWith(ownPictures))
  console.log(`${table}: ${own.length} pictures in our bucket without copies, ${missing.length - own.length} on other sites`)
  jobs.push(...(args.includes('external') ? missing : own))
}
if (!args.includes('external')) console.log('Pictures on other sites are skipped; add `external` to copy them too.')
if (!args.includes('run')) process.exit(0)

const folder = await mkdtemp(join(tmpdir(), 'picture-copies-'))
const total = { filled: 0, failed: 0, original: 0, stored: 0 }
const queue = [...jobs]
async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    try {
      const { original, stored } = await fillIn(job, folder)
      total.filled += 1
      total.original += original
      total.stored += stored
    } catch (error) {
      total.failed += 1
      console.log(`  ${job.table} ${job.row.slug ?? job.row.id}: ${error.message}`)
    }
  }
}
try {
  await Promise.all(Array.from({ length: WORKERS }, worker))
} finally {
  await rm(folder, { recursive: true, force: true })
}
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`
console.log(`done: ${total.filled} filled, ${total.failed} not; originals ${kb(total.original)}, copies ${kb(total.stored)}`)
if (total.failed > 0) process.exitCode = 1
