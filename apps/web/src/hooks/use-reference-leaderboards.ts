import { LEADERBOARDS_DEFAULT_LIMIT, referenceLeaderboardsQueryOptions } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useReferenceLeaderboards(limit = LEADERBOARDS_DEFAULT_LIMIT) {
  return useApiQuery(referenceLeaderboardsQueryOptions(limit))
}
