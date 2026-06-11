import { fetchReferenceLeaderboards } from '#/services/graphql/reference-leaderboards'
import { useApiQuery } from '#/utils/query-helpers'

const DEFAULT_LIMIT = 20

export function useReferenceLeaderboards(limit = DEFAULT_LIMIT) {
  return useApiQuery({
    queryKey: ['referenceLeaderboards', limit],
    queryFn: () => fetchReferenceLeaderboards(limit),
    staleTime: 120_000,
  })
}
