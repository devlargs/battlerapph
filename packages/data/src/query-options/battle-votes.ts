import { queryOptions } from '@tanstack/react-query'

import { fetchBattleVotes } from '../queries/battle-votes'

export function battleVotesQueryKey(battleId: string, userId: string | null) {
  return ['battle-votes', battleId, userId] as const
}

export function battleVotesQueryOptions(battleId: string, userId: string | null) {
  return queryOptions({
    queryKey: battleVotesQueryKey(battleId, userId),
    queryFn: () => fetchBattleVotes(battleId),
    staleTime: 30 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}
