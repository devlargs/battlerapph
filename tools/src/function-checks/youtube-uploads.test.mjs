// The youtube function's `uploads` action: which videos count as battles, and
// that a broken answer is an error (openspec change youtube-upload-watch).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { battleUploads, isBattleTitle, WATCHED_CHANNELS } from '../../../supabase/supabase/functions/youtube/uploads.ts'

const [fliptop, motus] = WATCHED_CHANNELS

test('titles: only "vs" as a word of its own makes a battle', () => {
  for (const title of [
    'FlipTop - Zaito vs K-Ram',
    'FlipTop - Loonie VS Abra',
    'FlipTop - Batas vs. Sak Maestro',
    'Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals',
  ]) assert.equal(isBattleTitle(title), true, title)
  for (const title of [
    'FlipTop Sound Check - Keelan | Isabuhay 2026 Finals',
    'FlipTop - Ahon 17 | Anygma Machine',
    'Canvas Sessions',
    'Private video',
  ]) assert.equal(isBattleTitle(title), false, title)
})

test('uploads: asks for the channel’s uploads playlist and keeps the battles', async () => {
  const asked = []
  const item = (videoId, title) => ({
    snippet: { title, publishedAt: '2026-12-02T00:00:00Z', thumbnails: { medium: { url: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` } } },
    contentDetails: { videoId, videoPublishedAt: '2026-12-01T00:00:00Z' },
  })
  const rows = await battleUploads(motus, 'key', async (url) => {
    asked.push(new URL(url).searchParams.get('playlistId'))
    return Response.json({ items: [item('olvredY2au8', 'Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals'), item('aaaaaaaaaaa', 'Motus Battle - Trailer')] })
  })
  assert.deepEqual(asked, ['UUe-t5kODRLIFwgU9mmor-LQ'])
  assert.deepEqual(rows, [
    {
      youtube_id: 'olvredY2au8',
      channel_id: motus.id,
      channel_name: 'Motus Battle',
      title: 'Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals',
      published_at: '2026-12-01T00:00:00Z',
      thumbnail_url: 'https://i.ytimg.com/vi/olvredY2au8/mqdefault.jpg',
    },
  ])
})

test('uploads: a missing key, an error or an answer without a list throws', async () => {
  await assert.rejects(battleUploads(fliptop, undefined, async () => assert.fail('asked YouTube')), /YOUTUBE_API_KEY/)
  await assert.rejects(battleUploads(fliptop, 'key', async () => new Response('down', { status: 503 })), /503/)
  await assert.rejects(battleUploads(fliptop, 'key', async () => Response.json({})), /without a list/)
})
