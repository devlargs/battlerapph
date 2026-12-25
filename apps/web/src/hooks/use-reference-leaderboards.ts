import { LEADERBOARDS_DEFAULT_LIMIT, referenceLeaderboardsQueryOptions } from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useReferenceLeaderboards(limit = LEADERBOARDS_DEFAULT_LIMIT) {
  return useArchiveQuery(referenceLeaderboardsQueryOptions(limit))
}
