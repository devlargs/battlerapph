import { beforeEach, describe, expect, it } from 'vitest'

import {
  BATTLE_REVIEW_MESSAGES,
  battleReviewInputError,
  battleReviewsQueryOptions,
  configureData,
  createBattleReview,
  DataError,
  deleteBattleReview,
  fetchBattleReviews,
  fetchMyBattleReview,
  updateBattleReview,
  type BattleReviewsPage,
} from '../index'

type Response = { data: unknown; error: { code?: string; message?: string } | null }

const state = {
  session: { user: { id: 'u1' } } as object | null,
  response: { data: [{ id: 'rev_1' }], error: null } as Response,
  rpcResponse: { data: null, error: null } as Response,
  calls: [] as Array<{ op: string; args: unknown[] }>,
}

const record = (op: string) => (...args: unknown[]) => {
  state.calls.push({ op, args })
  return builder
}

const builder = {
  insert: record('insert'),
  update: record('update'),
  delete: record('delete'),
  eq: record('eq'),
  select: (...args: unknown[]) => {
    state.calls.push({ op: 'select', args })
    return Promise.resolve(state.response)
  },
}

const fakeClient = {
  auth: { getSession: () => Promise.resolve({ data: { session: state.session } }) },
  from: (table: string) => {
    state.calls.push({ op: 'from', args: [table] })
    return builder
  },
  rpc: (...args: unknown[]) => {
    state.calls.push({ op: 'rpc', args })
    return Promise.resolve(state.rpcResponse)
  },
}

const review = (id: string) => ({
  id,
  rating: 4,
  body: 'Close one',
  createdAt: '2026-12-25T00:00:00Z',
  updatedAt: '2026-12-25T00:00:00Z',
  author: { id: 'u1', username: 'fan' },
})

beforeEach(() => {
  state.session = { user: { id: 'u1' } }
  state.response = { data: [{ id: 'rev_1' }], error: null }
  state.rpcResponse = { data: null, error: null }
  state.calls = []
  configureData({ getClient: () => fakeClient as never })
})

describe('reading reviews', () => {
  it('asks for one page of a battle and fills in an empty answer', async () => {
    const page = await fetchBattleReviews('btl_1', 20)

    expect(state.calls).toEqual([
      { op: 'rpc', args: ['web_battle_reviews', { p_battle: 'btl_1', p_limit: 20, p_offset: 20 }] },
    ])
    expect(page).toEqual({ items: [], total: 0, average: null })
  })

  it('returns the page as sent', async () => {
    state.rpcResponse = { data: { items: [review('rev_1')], total: 1, average: 4 }, error: null }

    expect(await fetchBattleReviews('btl_1')).toEqual({ items: [review('rev_1')], total: 1, average: 4 })
  })

  it('reads the caller’s own review', async () => {
    state.rpcResponse = { data: review('rev_9'), error: null }

    expect((await fetchMyBattleReview('btl_1'))?.id).toBe('rev_9')
    expect(state.calls[0].args).toEqual(['web_my_battle_review', { p_battle: 'btl_1' }])
  })

  it('rejects with the server’s message', async () => {
    state.rpcResponse = { data: null, error: { message: 'boom' } }

    await expect(fetchBattleReviews('btl_1')).rejects.toEqual(new DataError('boom'))
  })
})

describe('paging', () => {
  const page = (count: number, total: number): BattleReviewsPage => ({
    items: Array.from({ length: count }, (_, i) => review(`rev_${i}`)),
    total,
    average: 4,
  })
  const next = battleReviewsQueryOptions('btl_1').getNextPageParam

  it('offers the next 20 while more are left', () => {
    expect(next(page(20, 45), [page(20, 45)], 0, [0])).toBe(20)
    expect(next(page(20, 45), [page(20, 45), page(20, 45)], 20, [0, 20])).toBe(40)
  })

  it('stops at the end', () => {
    expect(next(page(20, 20), [page(20, 20)], 0, [0])).toBeUndefined()
    expect(next(page(5, 25), [page(20, 25), page(5, 25)], 20, [0, 20])).toBeUndefined()
  })
})

describe('writing reviews', () => {
  it('posts the trimmed review for the battle', async () => {
    await createBattleReview('btl_1', { rating: 5, body: '  Classic  ' })

    expect(state.calls).toEqual([
      { op: 'from', args: ['battle_reviews'] },
      { op: 'insert', args: [{ battle_id: 'btl_1', rating: 5, body: 'Classic' }] },
      { op: 'select', args: ['id'] },
    ])
  })

  it('edits only the rating and the text', async () => {
    await updateBattleReview('rev_1', { rating: 2, body: 'Changed my mind' })

    expect(state.calls).toEqual([
      { op: 'from', args: ['battle_reviews'] },
      { op: 'update', args: [{ rating: 2, body: 'Changed my mind' }] },
      { op: 'eq', args: ['id', 'rev_1'] },
      { op: 'select', args: ['id'] },
    ])
  })

  it('deletes by id', async () => {
    await deleteBattleReview('rev_1')

    expect(state.calls.map((call) => call.op)).toEqual(['from', 'delete', 'eq', 'select'])
  })

  it('sends nothing without a session', async () => {
    state.session = null

    await expect(createBattleReview('btl_1', { rating: 5, body: 'Hi' })).rejects.toEqual(
      new DataError(BATTLE_REVIEW_MESSAGES.signedOut),
    )
    expect(state.calls).toEqual([])
  })

  it('sends nothing when the review breaks the rules', async () => {
    for (const input of [
      { rating: 0, body: 'Low' },
      { rating: 6, body: 'High' },
      { rating: 4.5, body: 'Half' },
      { rating: 4, body: '   ' },
      { rating: 4, body: 'x'.repeat(2001) },
    ]) {
      expect(battleReviewInputError(input)).toBe(BATTLE_REVIEW_MESSAGES.invalid)
      await expect(createBattleReview('btl_1', input)).rejects.toBeInstanceOf(DataError)
    }
    expect(battleReviewInputError({ rating: 1, body: 'x'.repeat(2000) })).toBeNull()
    expect(state.calls).toEqual([])
  })

  it('names a second review, the hourly limit and other failures', async () => {
    const failure = async (code: string) => {
      state.response = { data: null, error: { code } }
      return createBattleReview('btl_1', { rating: 5, body: 'Hi' }).catch((error: Error) => error.message)
    }

    expect(await failure('23505')).toBe(BATTLE_REVIEW_MESSAGES.duplicate)
    expect(await failure('54000')).toBe(BATTLE_REVIEW_MESSAGES.rateLimited)
    expect(await failure('23514')).toBe(BATTLE_REVIEW_MESSAGES.invalid)
    expect(await failure('42501')).toBe(BATTLE_REVIEW_MESSAGES.notAllowed)
    expect(await failure('XX000')).toBe(BATTLE_REVIEW_MESSAGES.failed)
  })

  it('says so when a change touched no review', async () => {
    state.response = { data: [], error: null }

    await expect(updateBattleReview('rev_2', { rating: 1, body: 'Not mine' })).rejects.toEqual(
      new DataError(BATTLE_REVIEW_MESSAGES.notAllowed),
    )
    await expect(deleteBattleReview('rev_2')).rejects.toEqual(new DataError(BATTLE_REVIEW_MESSAGES.notAllowed))
  })
})
