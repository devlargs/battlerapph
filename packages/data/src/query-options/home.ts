import { queryOptions } from '@tanstack/react-query'

import {
  fetchFeaturedBattleOfMonth,
  fetchRecentBattlesWithVerses,
} from '../queries/home'
import { fetchMostViewedEmcees } from '../queries/emcees'
import { apiQueryDefaults } from './defaults'

export const HOME_RECENT_LIMIT = 4
export const HOME_ROSTER_POOL = 60

export function featuredBattleQueryOptions(monthYear: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['featuredBattleOfMonth', monthYear],
    queryFn: () => fetchFeaturedBattleOfMonth(monthYear),
    staleTime: 60_000,
  })
}

export function recentBattlesQueryOptions(
  limit: number,
  excludeBattleId?: string,
) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['recentBattlesWithVerses', limit, excludeBattleId ?? ''],
    queryFn: () => fetchRecentBattlesWithVerses(limit, excludeBattleId),
    staleTime: 60_000,
  })
}

export function mostViewedEmceesQueryOptions(limit: number) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['emcees', 'most-viewed', limit],
    queryFn: () => fetchMostViewedEmcees(limit),
  })
}
