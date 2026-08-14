import { fetchSiteStats } from '#/services/graphql/site-stats'
import { useApiQuery } from '#/utils/query-helpers'

export function useSiteStats() {
  return useApiQuery({
    queryKey: ['siteStats'],
    queryFn: fetchSiteStats,
    staleTime: 10 * 60 * 1000,
  })
}
