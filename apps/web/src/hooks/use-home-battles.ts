import { currentMonthYear } from '#/services/supabase/home'
import {
  HOME_RECENT_LIMIT,
  featuredBattleQueryOptions,
  recentBattlesQueryOptions,
} from '#/services/query-options/home'
import { useApiQuery } from '#/utils/query-helpers'

export function useHomeBattles() {
  const featuredQuery = useApiQuery(
    featuredBattleQueryOptions(currentMonthYear()),
  )

  const recentQuery = useApiQuery(
    recentBattlesQueryOptions(HOME_RECENT_LIMIT, featuredQuery.data?.battle._id),
  )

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
