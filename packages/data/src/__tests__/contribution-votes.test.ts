import { beforeEach, describe, expect, it } from 'vitest'

import {
  configureData,
  CONTRIBUTION_VOTE_MESSAGES,
  fetchContributionVotes,
  setContributionVote,
  tallyAfter,
} from '../index'

const state = {
  session: {} as object | null,
  response: { data: null as unknown, error: null as { code?: string; message: string } | null },
  calls: [] as unknown[][],
}

beforeEach(() => {
  state.session = {}
  state.response = { data: null, error: null }
  state.calls = []
  configureData({
    getClient: () =>
      ({
        auth: { getSession: () => Promise.resolve({ data: { session: state.session } }) },
        rpc: (...args: unknown[]) => {
          state.calls.push(args)
          return Promise.resolve(state.response)
        },
      }) as never,
  })
})

describe('contribution votes', () => {
  it('asks for at most 100 ids at a time', async () => {
    const ids = Array.from({ length: 150 }, (_, index) => `ann_${index}`)
    expect(await fetchContributionVotes(ids)).toEqual({})
    expect(state.calls.map((call) => (call[1] as { p_ids: string[] }).p_ids.length)).toEqual([100, 50])
  })

  it('saves a vote and returns the stored counts', async () => {
    state.response.data = { likes: 3, dislikes: 1, mine: 1 }
    expect(await setContributionVote('ann_1', 1)).toEqual(state.response.data)
    expect(state.calls).toEqual([['set_contribution_vote', { p_id: 'ann_1', p_value: 1 }]])
  })

  it('sends nothing for a signed-out visitor', async () => {
    state.session = null
    await expect(setContributionVote('ann_1', 1)).rejects.toThrow(CONTRIBUTION_VOTE_MESSAGES.signedOut)
    expect(state.calls).toEqual([])
  })

  it('explains a refusal', async () => {
    state.response.error = { code: '22023', message: 'contribution_vote_own' }
    await expect(setContributionVote('ann_1', 1)).rejects.toThrow(CONTRIBUTION_VOTE_MESSAGES.own)
    state.response.error = { code: 'P0002', message: 'contribution_vote_not_found' }
    await expect(setContributionVote('ann_1', 1)).rejects.toThrow(CONTRIBUTION_VOTE_MESSAGES.notFound)
  })

  it('counts a like, a switch and a vote taken back', () => {
    const liked = tallyAfter({ likes: 2, dislikes: 1, mine: 0 }, 1)
    expect(liked).toEqual({ likes: 3, dislikes: 1, mine: 1 })
    const switched = tallyAfter(liked, -1)
    expect(switched).toEqual({ likes: 2, dislikes: 2, mine: -1 })
    expect(tallyAfter(switched, 0)).toEqual({ likes: 2, dislikes: 1, mine: 0 })
  })
})
