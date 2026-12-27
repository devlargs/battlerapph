// Issue #18: the youtube function's `stats` action asks YouTube for at most
// 50 ids per call and caps a request at 100 links. Node 24 imports the
// function's pure helper module directly (type stripping).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasHdThumbnail, looksLikeSecretKey, recountRows, refusedClaim, statsFor, statsIds } from '../../../supabase/supabase/functions/youtube/videos.ts'

const ids = (n) => Array.from({ length: n }, (_, i) => `vid${String(i).padStart(8, '0')}`)

const fakeYouTube = () => {
  const calls = []
  const fetcher = async (url) => {
    const requested = new URL(url).searchParams.get('id').split(',')
    calls.push(requested.length)
    if (requested.length > 50) return Response.json({ items: [] })
    return Response.json({ items: requested.map(() => ({ statistics: { viewCount: '10', likeCount: '2' } })) })
  }
  return { calls, fetcher }
}

test('stats: 60 videos are fetched 50 at a time and summed', async () => {
  const { calls, fetcher } = fakeYouTube()
  assert.deepEqual(await statsFor(ids(60), 'key', fetcher), { views: 600, likes: 120 })
  assert.deepEqual(calls, [50, 10])
})

test('stats: a failed call counts as zero, the rest still add up', async () => {
  let n = 0
  const fetcher = async (url) => {
    n += 1
    if (n === 1) return new Response('quota', { status: 403 })
    return fakeYouTube().fetcher(url)
  }
  assert.deepEqual(await statsFor(ids(60), 'key', fetcher), { views: 100, likes: 20 })
})

test('stats: no API key or no ids makes no call', async () => {
  const { calls, fetcher } = fakeYouTube()
  assert.deepEqual(await statsFor(ids(3), undefined, fetcher), { views: 0, likes: 0 })
  assert.deepEqual(await statsFor([], 'key', fetcher), { views: 0, likes: 0 })
  assert.equal(calls.length, 0)
})

test('stats: links are deduplicated and capped at 100', () => {
  const url = (id) => `https://www.youtube.com/watch?v=${id}`
  assert.deepEqual(statsIds([url('abcdefghijk'), `https://youtu.be/abcdefghijk`, 'nope', 5]), { ids: ['abcdefghijk'] })
  assert.equal(statsIds(ids(100).map(url)).ids.length, 100)
  assert.deepEqual(statsIds(ids(101).map(url)), { error: '`videoUrls` can have at most 100 links.' })
  assert.deepEqual(statsIds(undefined), { ids: [] })
})

test('large thumbnail: found, missing, and unknown when YouTube gives no clear answer', async () => {
  const asked = []
  const answering = (status) => async (url, init) => {
    asked.push([url, init.method])
    return new Response(null, { status })
  }
  assert.equal(await hasHdThumbnail('abcdefghijk', answering(200)), true)
  assert.equal(await hasHdThumbnail('abcdefghijk', answering(404)), false)
  assert.equal(await hasHdThumbnail('abcdefghijk', answering(503)), null)
  assert.equal(await hasHdThumbnail('abcdefghijk', async () => { throw new Error('offline') }), null)
  assert.deepEqual(asked[0], ['https://i.ytimg.com/vi/abcdefghijk/maxresdefault.jpg', 'HEAD'])
})

const jwt = (payload) => `x.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.y`

test('refresh: only tokens shaped like a secret key are worth verifying', () => {
  assert.equal(looksLikeSecretKey('sb_secret_abc'), true)
  assert.equal(looksLikeSecretKey(jwt({ role: 'service_role' })), true)
  for (const token of ['', 'sb_publishable_abc', 'a.b.c', jwt({ role: 'anon' }), jwt({ role: 'authenticated' }), jwt(null)]) {
    assert.equal(looksLikeSecretKey(token), false, token)
  }
})

test('refresh: only a claimed battle goes on to YouTube', () => {
  assert.equal(refusedClaim({ status: 'claimed', id: 'btl_1' }), null)
  assert.equal(refusedClaim({ status: 'limited' }).status, 429)
  assert.equal(refusedClaim({ status: 'not_found' }).status, 404)
  assert.equal(refusedClaim({ status: 'no_video' }).body.success, false)
  assert.deepEqual(refusedClaim({ status: 'fresh', views: 5, likes: 1, countedAt: '2026-12-25T00:00:00Z' }), {
    status: 200,
    body: {
      success: false,
      message: 'YouTube views were updated less than 24 hours ago',
      views: 5,
      likes: 1,
      countedAt: '2026-12-25T00:00:00Z',
    },
  })
})

const battle = (n, checkThumbnail = false) => ({ id: `btl_${n}`, videoUrl: `https://youtu.be/${ids(n + 1)[n]}`, checkThumbnail })

test('recount: one call for the group, and battles without counts are left out', async () => {
  const calls = []
  const checked = []
  const fetcher = async (url) => {
    const asked = new URL(url).searchParams.get('id').split(',')
    calls.push(asked)
    return Response.json({
      items: [
        { id: asked[0], statistics: { viewCount: '10', likeCount: '2' }, snippet: { publishedAt: '2026-01-02T03:04:05Z' }, contentDetails: { duration: 'PT1H2M3S' } },
        { id: asked[1], statistics: {} },
        { id: asked[3], statistics: { viewCount: '7' } },
      ],
    })
  }
  const battles = [battle(0), battle(1), battle(2), battle(3, true), { id: 'btl_x', videoUrl: 'nope', checkThumbnail: true }]
  const rows = await recountRows(battles, 'key', fetcher, async (id) => {
    checked.push(id)
    return true
  })
  assert.deepEqual(calls, [ids(4)])
  assert.deepEqual(checked, [ids(4)[3]])
  assert.deepEqual(rows, [
    { id: 'btl_0', videoUrl: battle(0).videoUrl, views: 10, likes: 2, publishedAt: '2026-01-02T03:04:05.000Z', durationSeconds: 3723, hdThumbnail: null },
    { id: 'btl_3', videoUrl: battle(3).videoUrl, views: 7, likes: 0, publishedAt: null, durationSeconds: null, hdThumbnail: true },
  ])
})

test('recount: a failed call or a missing key stores nothing', async () => {
  const thumbnail = async () => true
  assert.deepEqual(await recountRows([battle(0)], 'key', async () => new Response('quota', { status: 403 }), thumbnail), [])
  assert.deepEqual(await recountRows([battle(0)], 'key', async () => { throw new Error('offline') }, thumbnail), [])
  assert.deepEqual(await recountRows([battle(0)], undefined, async () => assert.fail('asked YouTube'), thumbnail), [])
})
