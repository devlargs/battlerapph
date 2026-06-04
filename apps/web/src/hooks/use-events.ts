import { getMeilisearchConfig } from '#/config/meilisearch'
import { queryLeaguesForFilter } from '#/services/meilisearch/battle-filters'
import {
  queryEvents,
  type EventsSortOption,
} from '#/services/meilisearch/events'
import { useApiQuery } from '#/utils/query-helpers'

const PAGE_SIZE = 24

export function useEventsSearch(options: {
  query: string
  sortBy: EventsSortOption
  page: number
  leagueId?: string
}) {
  const { isConfigured } = getMeilisearchConfig()
  const query = options.query.trim()

  return useApiQuery({
    queryKey: [
      'events',
      query,
      options.sortBy,
      options.page,
      options.leagueId ?? '',
    ],
    queryFn: () =>
      queryEvents({
        query,
        sortBy: options.sortBy,
        limit: PAGE_SIZE,
        offset: (options.page - 1) * PAGE_SIZE,
        leagueId: options.leagueId,
      }),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useEventLeagueFilterOptions() {
  const { isConfigured } = getMeilisearchConfig()

  return useApiQuery({
    queryKey: ['event-filter-leagues'],
    queryFn: () => queryLeaguesForFilter(),
    enabled: isConfigured,
    staleTime: 5 * 60 * 1000,
  })
}

export { PAGE_SIZE as EVENTS_PAGE_SIZE }
