import { queryOptions } from '@tanstack/react-query'

import { fetchEmceeImageMap } from '#/services/graphql/emcee-images'
import { fetchLocations } from '#/services/graphql/locations'
import { fetchReferenceLeaderboards } from '#/services/graphql/reference-leaderboards'
import { fetchSiteStats } from '#/services/graphql/site-stats'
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

export function emceeImageMapQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['emceeImageMap'],
    queryFn: fetchEmceeImageMap,
    staleTime: 30 * 60 * 1000,
  })
}
