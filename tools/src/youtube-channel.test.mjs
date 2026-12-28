import assert from 'node:assert/strict'
import { test } from 'node:test'
import { channelIdFromPage, hasVideos, needsChannelAddress } from './youtube-channel.mjs'

test('only YouTube links the website cannot show need a channel address', () => {
  for (const link of [
    'https://www.youtube.com/@KuyaPams',
    'https://www.youtube.com/c/AKLASTV/',
    'https://www.youtube.com/flictg',
  ]) assert.equal(needsChannelAddress(link), true, link)
  for (const link of [
    'https://www.youtube.com/channel/UCK0274wMtFPGlJY3goJBi5A',
    'https://www.youtube.com/user/delloinks',
    'https://example.com/@KuyaPams',
    '',
    null,
  ]) assert.equal(needsChannelAddress(link), false, String(link))
})

test('the channel id comes from the canonical link only', () => {
  const id = 'UCUW-Z3Hqv5hICFvE2jm-tCw'
  assert.equal(channelIdFromPage(`<link rel="canonical" href="https://www.youtube.com/channel/${id}">`), id)
  assert.equal(channelIdFromPage(`<a href="https://www.youtube.com/channel/${id}">`), null)
})

test('a playlist page without videos is empty', () => {
  assert.equal(hasVideos('{"videoId":"dQw4w9WgXcQ"}'), true)
  assert.equal(hasVideos('{"playlistId":"UU"}'), false)
})
