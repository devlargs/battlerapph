import { getMeilisearchConfig } from '#/config/meilisearch'
import type { BattlesSortOption } from '#/services/meilisearch/battles'
import {
  BATTLES_PAGE_SIZE,
  battleFilterEventsQueryOptions,
  battleFilterLeaguesQueryOptions,
  battlesSearchQueryOptions,
} from '#/services/query-options/search'
import { useApiQuery } from '#/utils/query-helpers'

export function useBattlesSearch(options: {
  query: string
  sortBy: BattlesSortOption
  page: number
  leagueId?: string
  eventId?: string
}) {
  const { isConfigured } = getMeilisearchConfig()

  return useApiQuery({
    ...battlesSearchQueryOptions(options),
    enabled: isConfigured,
    placeholderData: (prev) => prev,
  })
}

export function useBattleFilterOptions(leagueId?: string) {
  const { isConfigured } = getMeilisearchConfig()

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
