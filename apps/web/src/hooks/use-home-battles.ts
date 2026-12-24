import { featuredBattleQueryOptions } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'
import { currentMonthYear } from '@battlerapph/utils'

export function useHomeBattles() {
  const featuredQuery = useApiQuery(
    featuredBattleQueryOptions(currentMonthYear()),
  )

  return {
    featured: featuredQuery.data,
    isLoading: featuredQuery.isLoading,
    isFeaturedLoading: featuredQuery.isLoading,
    isError: featuredQuery.isError,
    error: featuredQuery.error,
  }
}
