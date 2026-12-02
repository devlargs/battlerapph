import { isSupabaseConfigured } from '#/config/supabase'
import type { EventsSortOption } from '#/services/supabase/events'
import {
  EVENTS_PAGE_SIZE,
  eventFilterLeaguesQueryOptions,
  eventsSearchQueryOptions,
} from '#/services/query-options/search'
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
