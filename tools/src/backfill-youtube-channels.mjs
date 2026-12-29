// Replace YouTube links (emcees' YouTube, leagues' and founders' websites) the website cannot show in its window
// (@handles, custom names) with the same channel's /channel/UC… address.
// Links whose channel is gone or has no public videos are listed and kept.
//
//   npm run backfill:youtube-channels -w battlerapph-tools            # list only
//   npm run backfill:youtube-channels -w battlerapph-tools -- run     # do it
//
// tools/.env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from '@supabase/supabase-js'
import { channelIdFromPage, hasVideos, needsChannelAddress } from './youtube-channel.mjs'

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: secret } = process.env
if (!url || !secret) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in tools/.env')
  process.exit(1)
}
const db = createClient(url, secret, { auth: { persistSession: false } })
const run = process.argv[2] === 'run'

// The cookie answers YouTube's consent page, which hides the channel.
const page = (address) =>
  fetch(address, {
    headers: { 'user-agent': 'Mozilla/5.0 Chrome/143.0.0.0', 'accept-language': 'en', cookie: 'SOCS=CAI' },
    signal: AbortSignal.timeout(20_000),
  })

async function resolve(address) {
  const response = await page(address)
  if (!response.ok) return { problem: `YouTube answered ${response.status}` }
  const id = channelIdFromPage(await response.text())
  if (!id) return { problem: 'no channel found on the page' }
  const uploads = await page(`https://www.youtube.com/playlist?list=UU${id.slice(2)}`)
  if (!uploads.ok || !hasVideos(await uploads.text())) return { problem: 'the channel has no public videos' }
  return { address: `https://www.youtube.com/channel/${id}` }
}

const SOURCES = [
  { table: 'emcees', name: 'alias', column: 'youtube' },
  { table: 'leagues', name: 'name', column: 'website' },
  { table: 'founders', name: 'alias', column: 'website' },
]

async function linksToChange({ table, name, column }) {
  const { data, error } = await db.from(table).select(`id, ${name}, ${column}`).not(column, 'is', null).order(name)
  if (error) throw error
  return data
    .filter((row) => needsChannelAddress(row[column]))
    .map((row) => ({ table, column, id: row.id, owner: row[name], link: row[column] }))
}

const links = (await Promise.all(SOURCES.map(linksToChange))).flat()

let changed = 0
async function work() {
  for (let item = links.shift(); item; item = links.shift()) {
    const { table, column, id, owner, link } = item
    const { address, problem } = await resolve(link.trim()).catch((cause) => ({ problem: cause.message }))
    if (problem) {
      console.log(`kept     ${owner}: ${link} (${problem})`)
      continue
    }
    if (run) {
      const { error: saveError } = await db
        .from(table)
        .update({ [column]: address })
        .eq('id', id)
        .eq(column, link)
      if (saveError) throw saveError
    }
    changed += 1
    console.log(`${run ? 'changed' : 'would change'} ${owner}: ${link} -> ${address}`)
  }
}
await Promise.all([work(), work(), work(), work(), work(), work()])
console.log(`${changed} ${run ? 'changed' : 'to change'}`)
