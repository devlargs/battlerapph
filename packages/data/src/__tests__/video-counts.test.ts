import { beforeEach, describe, expect, it, vi } from 'vitest'

import { configureData, DataError, refreshVideoCounts, videoCountsAreOld } from '../index'

const invoke = vi.fn()

beforeEach(() => {
  invoke.mockReset()
  configureData({ getClient: () => ({ functions: { invoke } }) as never })
})

describe('videoCountsAreOld', () => {
  const now = Date.parse('2026-12-25T12:00:00Z')
  const battle = (youtubeStatsUpdatedAt: string | null, urls = ['https://youtu.be/abcdefghijk']) => ({
    youtubeVideoUrls: urls,
    youtubeStatsUpdatedAt,
  })

  it('is old from 24 hours on, or when never counted', () => {
    expect(videoCountsAreOld(battle('2026-12-24T12:00:00Z'), now)).toBe(true)
    expect(videoCountsAreOld(battle('2026-12-24T12:00:01Z'), now)).toBe(false)
    expect(videoCountsAreOld(battle(null), now)).toBe(true)
  })

  it('is never old without a video', () => {
    expect(videoCountsAreOld(battle(null, []), now)).toBe(false)
  })
})

describe('refreshVideoCounts', () => {
  it('sends only the battle and returns the counts', async () => {
    invoke.mockResolvedValue({ data: { success: true, views: 12, likes: 3, countedAt: '2026-12-25T00:00:00Z' }, error: null })
    await expect(refreshVideoCounts('a-vs-b')).resolves.toEqual({
      youtubeViews: 12,
      youtubeLikes: 3,
      youtubeStatsUpdatedAt: '2026-12-25T00:00:00Z',
    })
    expect(invoke).toHaveBeenCalledWith('youtube', { body: { action: 'refresh', battleSlug: 'a-vs-b' } })
  })

  it('returns nothing when YouTube gave no counts', async () => {
    invoke.mockResolvedValue({ data: { success: false, message: 'YouTube did not return any counts' }, error: null })
    await expect(refreshVideoCounts('a-vs-b')).resolves.toBeNull()
  })

  it('rejects when refused', async () => {
    const context = new Response(JSON.stringify({ error: 'Too many refreshes.' }), { status: 429 })
    invoke.mockResolvedValue({ data: null, error: { context } })
    await expect(refreshVideoCounts('a-vs-b')).rejects.toEqual(new DataError('Too many refreshes.'))
  })
})
