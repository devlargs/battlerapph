// The youtube function's `playlist` action: reads every page in order, and never
// answers a failure as an empty playlist (openspec change add-battles-from-playlist).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_PLAYLIST_VIDEOS, readPlaylist } from '../../../supabase/supabase/functions/youtube/playlist.ts'

const about = (itemCount) => ({ items: [{ snippet: { title: 'KALAYAAN 2' }, contentDetails: { itemCount } }] })
const video = (n) => ({ contentDetails: { videoId: `video${n}` }, snippet: { title: `Battle ${n}` } })

const youtube = (count, asked = []) => async (url) => {
  const { pathname, searchParams } = new URL(url)
  asked.push(pathname.split('/').pop())
  if (pathname.endsWith('/playlists')) return Response.json(about(count))
  const start = Number(searchParams.get('pageToken') ?? 0)
  const items = Array.from({ length: Math.min(50, count - start) }, (_, index) => video(start + index))
  return Response.json({ items, ...(start + 50 < count && { nextPageToken: String(start + 50) }) })
}

test('playlist: the title and every page of videos, in order', async () => {
  const asked = []
  const { title, videos } = await readPlaylist('PL1', 'key', youtube(70, asked))
  assert.equal(title, 'KALAYAAN 2')
  assert.deepEqual(videos.map(({ id }) => id), Array.from({ length: 70 }, (_, n) => `video${n}`))
  assert.equal(videos[69].title, 'Battle 69')
  assert.deepEqual(asked, ['playlists', 'playlistItems', 'playlistItems'])
})

test('playlist: a missing one is a 404 and a too long one a 400, before its videos are read', async () => {
  const missing = await readPlaylist('PL1', 'key', async () => Response.json({ items: [] }))
  assert.equal(missing.status, 404)
  const asked = []
  const long = await readPlaylist('PL1', 'key', youtube(MAX_PLAYLIST_VIDEOS + 1, asked))
  assert.equal(long.status, 400)
  assert.deepEqual(asked, ['playlists'])
})

test('playlist: a missing key, an error or an answer without a list throws', async () => {
  await assert.rejects(readPlaylist('PL1', undefined, async () => assert.fail('asked YouTube')), /YOUTUBE_API_KEY/)
  await assert.rejects(readPlaylist('PL1', 'key', async () => new Response('down', { status: 503 })), /503/)
  await assert.rejects(readPlaylist('PL1', 'key', async () => Response.json({})), /without a list/)
})
