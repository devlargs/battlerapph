import { callRpc, client, DataError } from '../client'

export type BattleVotes = {
  counts: Record<string, number>
  total: number
  mine: string | null
}

export const BATTLE_VOTE_MESSAGES = {
  signedOut: 'Sign in to vote on this battle.',
  notAllowed: 'This battle does not take that vote.',
  failed: 'Could not save your vote. Please try again.',
} as const

function toBattleVotes(row: Partial<BattleVotes> | null): BattleVotes {
  return { counts: row?.counts ?? {}, total: row?.total ?? 0, mine: row?.mine ?? null }
}

export async function fetchBattleVotes(battleId: string): Promise<BattleVotes> {
  return toBattleVotes(
    await callRpc<BattleVotes | null>('web_battle_votes', { p_battle: battleId }),
  )
}

export async function setBattleVote(
  battleId: string,
  emceeId: string | null,
): Promise<BattleVotes> {
  const supabase = await client()
  const { data: auth } = await supabase.auth.getSession()
  if (!auth.session) throw new DataError(BATTLE_VOTE_MESSAGES.signedOut)
  const { data, error } = await supabase.rpc('set_battle_vote', {
    p_battle: battleId,
    p_emcee: emceeId,
  })
  if (error?.code === '42501') throw new DataError(BATTLE_VOTE_MESSAGES.signedOut)
  if (error?.code === '22023') throw new DataError(BATTLE_VOTE_MESSAGES.notAllowed)
  if (error) throw new DataError(BATTLE_VOTE_MESSAGES.failed)
  return toBattleVotes(data as BattleVotes | null)
}

export function votesAfter(votes: BattleVotes, emceeId: string | null): BattleVotes {
  if (votes.mine === emceeId) return votes
  const counts = { ...votes.counts }
  if (votes.mine) counts[votes.mine] = Math.max((counts[votes.mine] ?? 0) - 1, 0)
  if (emceeId) counts[emceeId] = (counts[emceeId] ?? 0) + 1
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  return { counts, total, mine: emceeId }
}
