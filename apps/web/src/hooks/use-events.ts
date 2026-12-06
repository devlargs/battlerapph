import { isSupabaseConfigured } from '#/config/supabase'
import {
  eventFilterLeaguesQueryOptions,
  EVENTS_PAGE_SIZE,
  eventsSearchQueryOptions,
  type EventsSortOption,
} from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useEventsSearch(options: {
  query: string
  sortBy: EventsSortOption
  page: number
  leagueId?: string
}) {
  const isConfigured = isSupabaseConfigured()

  return useApiQuery({
    ...eventsSearchQueryOptions(options),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useEventLeagueFilterOptions() {
  const isConfigured = isSupabaseConfigured()

  return useApiQuery({
    ...eventFilterLeaguesQueryOptions(),
    enabled: isConfigured,
  })
}

export { EVENTS_PAGE_SIZE }
