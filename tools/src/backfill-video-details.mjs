// One-off: fill battles.youtube_published_at / youtube_duration_seconds for
// battles that have none, by clearing each one's 24-hour refresh lock and
// calling the `youtube` refresh with the secret key (which also updates the
// counts). The secret key skips the visitor limits, but a battle attempted in the last 24 hours is skipped.
// Needs YOUTUBE_API_KEY set on the Supabase project.
//
//   npm run backfill:video-details -w battlerapph-tools            # count only
//   npm run backfill:video-details -w battlerapph-tools -- run     # do it
//
// tools/.env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from '@supabase/supabase-js'

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: secret } = process.env
if (!url || !secret) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in tools/.env')
  process.exit(1)
}
const db = createClient(url, secret, { auth: { persistSession: false } })

const rows = []
for (let from = 0; ; from += 1000) {
  const { data, error } = await db
    .from('battles')
    .select('id, slug')
    .is('youtube_published_at', null)
    .not('slug', 'is', null)
    .order('id')
    .range(from, from + 999)
  if (error) throw error
  rows.push(...data)
  if (data.length < 1000) break
}
console.log(`${rows.length} battles have no video publish time`)
if (process.argv[2] !== 'run') process.exit(0)

let filled = 0
let failed = 0
for (const [index, row] of rows.entries()) {
  const { error } = await db.from('battles').update({ youtube_stats_updated_at: null }).eq('id', row.id)
  if (error) throw error
  const response = await fetch(`${url}/functions/v1/youtube`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}`, apikey: secret },
    body: JSON.stringify({ action: 'refresh', battleSlug: row.slug }),
  })
  const body = await response.json().catch(() => ({}))
  const { data } = await db.from('battles').select('youtube_published_at').eq('id', row.id).maybeSingle()
  if (data?.youtube_published_at) filled += 1
  else {
    failed += 1
    if (failed <= 10) console.log(`  ${row.slug}: ${body.message ?? body.error ?? response.status}`)
  }
  if ((index + 1) % 100 === 0) console.log(`${index + 1}/${rows.length}: ${filled} filled, ${failed} not`)
}
console.log(`done: ${filled} filled, ${failed} not`)
