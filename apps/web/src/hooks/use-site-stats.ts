import { siteStatsQueryOptions } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useSiteStats() {
  return useApiQuery(siteStatsQueryOptions())
}
