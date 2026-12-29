import { beforeEach, describe, expect, it, vi } from 'vitest'

import { configureData, fetchLastUpdatedBy, fetchUserAnnotations, fetchUserFeedback } from '../index'

const rpc = vi.fn()

beforeEach(() => {
  rpc.mockReset()
  configureData({ getClient: () => ({ rpc }) as never })
})

describe('fetchUserFeedback', () => {
  it('asks for one page and reads line corrections', async () => {
    const content = JSON.stringify({ lineId: 4, lineUid: 'l4', original: 'a', suggested: 'b' })
    rpc.mockResolvedValue({
      data: { username: 'Fan123', isPublic: true, items: [{ id: 'fdb_1', page: 'verse', content }], totalCount: 41, approvedCount: 2, rejectedCount: 1 },
      error: null,
    })
    const page = await fetchUserFeedback('fan123', 3)
    expect(rpc).toHaveBeenCalledWith('web_user_feedback', { p_username: 'fan123', p_limit: 20, p_offset: 40 })
    expect(page?.items[0].lineCorrection).toMatchObject({ original: 'a', suggested: 'b' })
  })

  it('is null for an unknown username', async () => {
    rpc.mockResolvedValue({ data: null, error: null })
    expect(await fetchUserFeedback('nobody')).toBeNull()
  })
})

describe('fetchUserAnnotations', () => {
  it('asks for one page, and is empty for an unknown username', async () => {
    rpc.mockResolvedValue({ data: null, error: null })
    expect(await fetchUserAnnotations('fan123', 2)).toEqual({ items: [], totalCount: 0 })
    expect(rpc).toHaveBeenCalledWith('web_user_annotations', { p_username: 'fan123', p_limit: 20, p_offset: 20 })
  })
})

describe('fetchLastUpdatedBy', () => {
  it('returns the username, or null when nobody is credited', async () => {
    rpc.mockResolvedValueOnce({ data: { username: 'fan123' }, error: null })
    expect(await fetchLastUpdatedBy('btl_1')).toBe('fan123')
    rpc.mockResolvedValueOnce({ data: null, error: null })
    expect(await fetchLastUpdatedBy('btl_1')).toBeNull()
  })
})
