import { queryOptions } from '@tanstack/react-query'

import { fetchLocations } from '#/services/supabase/locations'
import { fetchReferenceLeaderboards } from '#/services/supabase/reference-leaderboards'
import { fetchSiteStats } from '#/services/supabase/site-stats'
import { apiQueryDefaults } from '#/services/query-options/defaults'

export const LEADERBOARDS_DEFAULT_LIMIT = 20
export const LOCATIONS_DEFAULT_LIMIT = 100

export function siteStatsQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['siteStats'],
    queryFn: fetchSiteStats,
    staleTime: 10 * 60 * 1000,
  })
}

export function referenceLeaderboardsQueryOptions(
  limit = LEADERBOARDS_DEFAULT_LIMIT,
) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['referenceLeaderboards', limit],
    queryFn: () => fetchReferenceLeaderboards(limit),
    staleTime: 120_000,
  })
}

export function locationsQueryOptions(limit = LOCATIONS_DEFAULT_LIMIT) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['locations', limit],
    queryFn: () => fetchLocations(limit),
  })
}
