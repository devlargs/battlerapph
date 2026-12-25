import { siteStatsQueryOptions } from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useSiteStats() {
  return useArchiveQuery(siteStatsQueryOptions())
}
