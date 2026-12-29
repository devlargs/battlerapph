import { queryOptions } from '@tanstack/react-query'

import { fetchContributionVotes } from '../queries/contribution-votes'

export function contributionVotesQueryKey(ids: string[], userId: string | null) {
  return ['contribution-votes', userId, ids] as const
}

export function contributionVotesQueryOptions(ids: string[], userId: string | null) {
  return queryOptions({
    queryKey: contributionVotesQueryKey(ids, userId),
    queryFn: () => fetchContributionVotes(ids),
    staleTime: 30 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}
