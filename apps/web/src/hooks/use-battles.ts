import { getMeilisearchConfig } from '#/config/meilisearch'
import {
  queryEventsForFilter,
  queryLeaguesForFilter,
} from '#/services/meilisearch/battle-filters'
import {
  queryBattles,
  type BattlesSortOption,
} from '#/services/meilisearch/battles'
import { useApiQuery } from '#/utils/query-helpers'

const PAGE_SIZE = 24

export function useBattlesSearch(options: {
  query: string
  sortBy: BattlesSortOption
  page: number
  leagueId?: string
  eventId?: string
}) {
  const { isConfigured } = getMeilisearchConfig()
  const query = options.query.trim()

  return useApiQuery({
    queryKey: [
      'battles',
      query,
      options.sortBy,
      options.page,
      options.leagueId ?? '',
      options.eventId ?? '',
    ],
    queryFn: () =>
      queryBattles({
        query,
        sortBy: options.sortBy,
        limit: PAGE_SIZE,
        offset: (options.page - 1) * PAGE_SIZE,
        leagueId: options.leagueId,
        eventId: options.eventId,
      }),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useBattleFilterOptions(leagueId?: string) {
  const { isConfigured } = getMeilisearchConfig()

  const leaguesQuery = useApiQuery({
    queryKey: ['battle-filter-leagues'],
    queryFn: () => queryLeaguesForFilter(),
    enabled: isConfigured,
    staleTime: 5 * 60 * 1000,
  })

  const eventsQuery = useApiQuery({
    queryKey: ['battle-filter-events', leagueId ?? ''],
    queryFn: () => queryEventsForFilter(leagueId),
    enabled: isConfigured,
    staleTime: 5 * 60 * 1000,
  })

  return {
    leagues: leaguesQuery.data ?? [],
    events: eventsQuery.data ?? [],
    isLoading: leaguesQuery.isLoading || eventsQuery.isLoading,
  }
}

export { PAGE_SIZE as BATTLES_PAGE_SIZE }
