import { callRpc, client, DataError } from '../client'

// 1 likes, -1 dislikes, 0 is no vote.
export type VoteValue = 1 | -1 | 0

export type ContributionTally = {
  likes: number
  dislikes: number
  mine: VoteValue
}

// By annotation or feedback id. One the public cannot see is missing.
export type ContributionVotes = Record<string, ContributionTally>

export const CONTRIBUTION_VOTE_MESSAGES = {
  signedOut: 'Sign in to like or dislike this.',
  own: 'You cannot vote on your own contribution.',
  notFound: 'This is no longer public, so it takes no votes.',
  failed: 'Could not save your vote. Please try again.',
} as const

// The database answers for at most this many ids a call.
export const CONTRIBUTION_VOTES_LIMIT = 100

export async function fetchContributionVotes(ids: string[]): Promise<ContributionVotes> {
  const batches: string[][] = []
  for (let start = 0; start < ids.length; start += CONTRIBUTION_VOTES_LIMIT) {
    batches.push(ids.slice(start, start + CONTRIBUTION_VOTES_LIMIT))
  }
  const answers = await Promise.all(
    batches.map((batch) =>
      callRpc<ContributionVotes | null>('web_contribution_votes', { p_ids: batch }),
    ),
  )
  return Object.assign({}, ...answers) as ContributionVotes
}

export async function setContributionVote(
  id: string,
  value: VoteValue,
): Promise<ContributionTally> {
  const supabase = await client()
  const { data: auth } = await supabase.auth.getSession()
  if (!auth.session) throw new DataError(CONTRIBUTION_VOTE_MESSAGES.signedOut)
  const { data, error } = await supabase.rpc('set_contribution_vote', { p_id: id, p_value: value })
  if (error?.code === '42501') throw new DataError(CONTRIBUTION_VOTE_MESSAGES.signedOut)
  if (error?.code === 'P0002') throw new DataError(CONTRIBUTION_VOTE_MESSAGES.notFound)
  if (error?.message.startsWith('contribution_vote_own')) {
    throw new DataError(CONTRIBUTION_VOTE_MESSAGES.own)
  }
  if (error || !data) throw new DataError(CONTRIBUTION_VOTE_MESSAGES.failed)
  return data as ContributionTally
}

export function tallyAfter(tally: ContributionTally, value: VoteValue): ContributionTally {
  const count = (kind: 1 | -1) => Number(value === kind) - Number(tally.mine === kind)
  return {
    likes: Math.max(tally.likes + count(1), 0),
    dislikes: Math.max(tally.dislikes + count(-1), 0),
    mine: value,
  }
}
