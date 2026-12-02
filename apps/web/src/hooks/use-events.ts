import { getMeilisearchConfig } from '#/config/meilisearch'
import type { EventsSortOption } from '#/services/meilisearch/events'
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
  const { isConfigured } = getMeilisearchConfig()

  return useApiQuery({
    ...eventsSearchQueryOptions(options),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useEventLeagueFilterOptions() {
  const { isConfigured } = getMeilisearchConfig()

  return useApiQuery({
    ...eventFilterLeaguesQueryOptions(),
    enabled: isConfigured,
  })
}

export { EVENTS_PAGE_SIZE }
