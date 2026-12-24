import { isSupabaseConfigured } from '#/config/supabase'
import {
  battleFilterEventsQueryOptions,
  battleFilterLeaguesQueryOptions,
  BATTLES_PAGE_SIZE,
  battlesSearchQueryOptions,
  battleYearsQueryOptions,
  type BattlesSortOption,
  yearBattlesQueryOptions,
} from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useBattlesSearch(options: {
  query: string
  sortBy: BattlesSortOption
  page: number
  leagueId?: string
  eventId?: string
}) {
  const isConfigured = isSupabaseConfigured()

  return useApiQuery({
    ...battlesSearchQueryOptions(options),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useBattleYears() {
  const { data } = useApiQuery({
    ...battleYearsQueryOptions(),
    enabled: isSupabaseConfigured(),
  })
  return data ?? []
}

export function useYearBattles(year: number) {
  return useApiQuery({
    ...yearBattlesQueryOptions(year),
    enabled: isSupabaseConfigured(),
  })
}

export function useBattleFilterOptions(leagueId?: string) {
  const isConfigured = isSupabaseConfigured()

  const leaguesQuery = useApiQuery({
    ...battleFilterLeaguesQueryOptions(),
    enabled: isConfigured,
  })

  const eventsQuery = useApiQuery({
    ...battleFilterEventsQueryOptions(leagueId),
    enabled: isConfigured,
  })

  return {
    leagues: leaguesQuery.data ?? [],
    events: eventsQuery.data ?? [],
    isLoading: leaguesQuery.isLoading || eventsQuery.isLoading,
  }
}

export { BATTLES_PAGE_SIZE }
