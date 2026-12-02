import { siteStatsQueryOptions } from '#/services/query-options/site'
import { useApiQuery } from '#/utils/query-helpers'

export function useSiteStats() {
  return useApiQuery(siteStatsQueryOptions())
}
