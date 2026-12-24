import { featuredBattleQueryOptions } from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'
import { currentMonthYear } from '@battlerapph/utils'

export function useHomeBattles() {
  const featuredQuery = useArchiveQuery(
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
