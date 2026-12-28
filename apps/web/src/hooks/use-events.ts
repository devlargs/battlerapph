import { isSupabaseConfigured } from '#/config/supabase'
import {
  eventFilterLeaguesQueryOptions,
  EVENTS_PAGE_SIZE,
  eventsSearchQueryOptions,
  eventYearsQueryOptions,
  type EventsSortOption,
} from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useEventsSearch(options: {
  query: string
  sortBy: EventsSortOption
  page: number
  leagueId?: string
  year?: number
  limit?: number
}) {
  const isConfigured = isSupabaseConfigured()

  return useArchiveQuery({
    ...eventsSearchQueryOptions(options),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useEventYears(leagueId?: string) {
  const { data, isPlaceholderData } = useArchiveQuery({
    ...eventYearsQueryOptions(leagueId),
    enabled: isSupabaseConfigured(),
    placeholderData: (prev) => prev,
  })
  return { years: data ?? [], isUpdating: isPlaceholderData }
}

export function useEventLeagueFilterOptions() {
  const isConfigured = isSupabaseConfigured()

  return useArchiveQuery({
    ...eventFilterLeaguesQueryOptions(),
    enabled: isConfigured,
  })
}

export { EVENTS_PAGE_SIZE }
