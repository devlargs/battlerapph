import { beforeEach, describe, expect, it, vi } from 'vitest'

import { configureData, fetchMyFeedback, fetchMyPendingLineCorrections, parseLineCorrectionContent, withdrawFeedback } from '../index'

const rpc = vi.fn()

beforeEach(() => {
  rpc.mockReset()
  configureData({ getClient: () => ({ rpc }) as never })
})

const row = (overrides: Record<string, unknown>) => ({
  id: 'fdb_1',
  page: 'emcee',
  pageId: 'emc_1',
  field: 'alias',
  status: 'pending',
  content: 'New alias',
  createdAt: '2026-12-25T00:00:00Z',
  updatedAt: '2026-12-25T00:00:00Z',
  target: { name: 'Alpha', slug: 'alpha' },
  ...overrides,
})

describe('fetchMyFeedback', () => {
  it('asks for one page and parses line corrections', async () => {
    rpc.mockResolvedValue({
      data: {
        items: [
          row({}),
          row({
            id: 'fdb_2',
            page: 'verse',
            field: null,
            content: JSON.stringify({ lineId: 4, lineUid: 'ab:c', original: 'Luma', suggested: 'Bago' }),
          }),
        ],
        totalCount: 7,
      },
      error: null,
    })

    const page = await fetchMyFeedback({ status: 'pending', offset: 20 })

    expect(rpc).toHaveBeenCalledWith('web_my_feedback', { p_status: 'pending', p_limit: 20, p_offset: 20 })
    expect(page.totalCount).toBe(7)
    expect(page.items[0].lineCorrection).toBeNull()
    expect(page.items[1].lineCorrection).toEqual({ original: 'Luma', suggested: 'Bago', lineAnchor: 'line-abc' })
  })

  it('returns an empty page when there is nothing', async () => {
    rpc.mockResolvedValue({ data: null, error: null })
    expect(await fetchMyFeedback()).toEqual({ items: [], totalCount: 0 })
  })
})

describe('parseLineCorrectionContent', () => {
  it('falls back to the line id and ignores free text', () => {
    expect(parseLineCorrectionContent('{"lineId":3,"lineUid":null,"original":"a","suggested":"b"}')?.lineAnchor).toBe('line-3')
    expect(parseLineCorrectionContent('Typo in round 2')).toBeNull()
  })
})

describe('withdrawFeedback', () => {
  it('returns the new status', async () => {
    rpc.mockResolvedValue({ data: { status: 'withdrawn', updatedAt: 'later' }, error: null })
    expect(await withdrawFeedback('fdb_1')).toEqual({ ok: true, status: 'withdrawn', updatedAt: 'later' })
    expect(rpc).toHaveBeenCalledWith('withdraw_feedback', { p_id: 'fdb_1' })
  })

  it('tells a refused withdrawal from a failed request', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'feedback_not_withdrawable: fdb_1' } })
    expect(await withdrawFeedback('fdb_1')).toEqual({ ok: false, reason: 'not_withdrawable' })
    rpc.mockResolvedValue({ data: null, error: { message: 'Failed to fetch' } })
    expect(await withdrawFeedback('fdb_1')).toEqual({ ok: false, reason: 'network_error' })
  })
})

describe('fetchMyPendingLineCorrections', () => {
  function fakeTable(result: { data: unknown; error: unknown }) {
    const filters: [string, unknown][] = []
    const query = {
      select: vi.fn(() => query),
      eq: vi.fn((column: string, value: unknown) => {
        filters.push([column, value])
        return query
      }),
      then: (done: (value: typeof result) => unknown) => Promise.resolve(result).then(done),
    }
    const from = vi.fn(() => query)
    configureData({ getClient: () => ({ from }) as never })
    return { from, query, filters }
  }

  it('reads only the caller\'s pending corrections of the battle', async () => {
    const { from, query, filters } = fakeTable({
      data: [
        { id: 'fdb_4', content: JSON.stringify({ lineId: 4, lineUid: 'ab', original: 'a', suggested: 'b' }) },
        { id: 'fdb_9', content: JSON.stringify({ lineId: 9, lineUid: null, original: 'a', suggested: 'b' }) },
        { id: 'fdb_1', content: 'Typo in round 2' },
      ],
      error: null,
    })

    expect(await fetchMyPendingLineCorrections('btl_1', 'user-1')).toEqual([
      { id: 'fdb_4', lineId: 4, lineUid: 'ab', suggested: 'b' },
      { id: 'fdb_9', lineId: 9, lineUid: null, suggested: 'b' },
    ])
    expect(from).toHaveBeenCalledWith('feedbacks')
    expect(query.select).toHaveBeenCalledWith('id, content')
    expect(filters).toEqual([
      ['page', 'verse'],
      ['page_id', 'btl_1'],
      ['status', 'pending'],
      ['created_by', 'user-1'],
    ])
  })

  it('rejects when the read fails', async () => {
    fakeTable({ data: null, error: { message: 'boom' } })
    await expect(fetchMyPendingLineCorrections('btl_1', 'user-1')).rejects.toThrow('boom')
  })
})
