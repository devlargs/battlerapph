import { beforeEach, describe, expect, it } from 'vitest'

import {
  BATTLE_VOTE_MESSAGES,
  configureData,
  fetchBattleVotes,
  setBattleVote,
  votesAfter,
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

describe('battle votes', () => {
  it('fills in an empty tally', async () => {
    expect(await fetchBattleVotes('btl_1')).toEqual({ counts: {}, total: 0, mine: null })
    expect(state.calls).toEqual([['web_battle_votes', { p_battle: 'btl_1' }]])
  })

  it('saves a vote and returns the stored tally', async () => {
    state.response.data = { counts: { a: 3, b: 1 }, total: 4, mine: 'a' }
    expect(await setBattleVote('btl_1', 'a')).toEqual(state.response.data)
    expect(state.calls).toEqual([['set_battle_vote', { p_battle: 'btl_1', p_emcee: 'a' }]])
  })

  it('sends nothing for a signed-out visitor', async () => {
    state.session = null
    await expect(setBattleVote('btl_1', 'a')).rejects.toThrow(BATTLE_VOTE_MESSAGES.signedOut)
    expect(state.calls).toEqual([])
  })

  it.each([
    ['42501', BATTLE_VOTE_MESSAGES.signedOut],
    ['22023', BATTLE_VOTE_MESSAGES.notAllowed],
    ['XX000', BATTLE_VOTE_MESSAGES.failed],
  ])('explains a refusal with code %s', async (code, message) => {
    state.response.error = { code, message: 'raw' }
    await expect(setBattleVote('btl_1', 'a')).rejects.toThrow(message)
  })
})

describe('votesAfter', () => {
  const votes = { counts: { a: 2, b: 1 }, total: 3, mine: null }

  it('counts one vote per person when it is added, repeated, moved and taken back', () => {
    const voted = votesAfter(votes, 'a')
    expect(voted).toEqual({ counts: { a: 3, b: 1 }, total: 4, mine: 'a' })
    expect(votesAfter(voted, 'a')).toEqual(voted)
    expect(votesAfter(voted, 'b')).toEqual({ counts: { a: 2, b: 2 }, total: 4, mine: 'b' })
    expect(votesAfter(voted, null)).toEqual(votes)
  })
})
