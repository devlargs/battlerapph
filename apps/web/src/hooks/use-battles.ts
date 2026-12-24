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
import { useArchiveQuery } from '#/utils/query-helpers'

export function useBattlesSearch(options: {
  query: string
  sortBy: BattlesSortOption
  page: number
  leagueId?: string
  eventId?: string
  limit?: number
}) {
  const isConfigured = isSupabaseConfigured()

  return useArchiveQuery({
    ...battlesSearchQueryOptions(options),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useBattleYears() {
  const { data } = useArchiveQuery({
    ...battleYearsQueryOptions(),
    enabled: isSupabaseConfigured(),
  })
  return data ?? []
}

export function useYearBattles(year: number) {
  return useArchiveQuery({
    ...yearBattlesQueryOptions(year),
    enabled: isSupabaseConfigured(),
  })
}

export function useBattleFilterOptions(leagueId?: string) {
  const isConfigured = isSupabaseConfigured()

  const leaguesQuery = useArchiveQuery({
    ...battleFilterLeaguesQueryOptions(),
    enabled: isConfigured,
  })

  const eventsQuery = useArchiveQuery({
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
