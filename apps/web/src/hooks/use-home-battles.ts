import {
  currentMonthYear,
  fetchFeaturedBattleOfMonth,
  fetchRecentBattlesWithVerses,
} from '#/services/graphql/home'
import { useApiQuery } from '#/utils/query-helpers'

const RECENT_LIMIT = 4

export function useHomeBattles() {
  const monthYear = currentMonthYear()

  const featuredQuery = useApiQuery({
    queryKey: ['featuredBattleOfMonth', monthYear],
    queryFn: () => fetchFeaturedBattleOfMonth(monthYear),
    staleTime: 60_000,
  })

  const featuredBattleId = featuredQuery.data?.battle._id

  const recentQuery = useApiQuery({
    queryKey: ['recentBattlesWithVerses', RECENT_LIMIT, featuredBattleId ?? ''],
    queryFn: () =>
      fetchRecentBattlesWithVerses(RECENT_LIMIT, featuredBattleId),
    staleTime: 60_000,
  })

  return {
    featured: featuredQuery.data,
    recentBattles: recentQuery.data ?? [],
    isLoading: featuredQuery.isLoading || recentQuery.isLoading,
    isFeaturedLoading: featuredQuery.isLoading,
    isRecentLoading: recentQuery.isLoading,
    isError: featuredQuery.isError || recentQuery.isError,
    error: featuredQuery.error ?? recentQuery.error,
  }
}
