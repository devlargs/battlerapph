import { queryOptions } from '@tanstack/react-query'

import {
  queryEventsForFilter,
  queryLeaguesForFilter,
} from '#/services/meilisearch/battle-filters'
import {
  queryBattles,
  type BattlesSortOption,
} from '#/services/meilisearch/battles'
import { queryEmcees, type EmceesSortOption } from '#/services/meilisearch/emcees'
import { queryEvents, type EventsSortOption } from '#/services/meilisearch/events'
import { apiQueryDefaults } from '#/services/query-options/defaults'

export const BATTLES_PAGE_SIZE = 24
export const EMCEES_PAGE_SIZE = 24
export const EVENTS_PAGE_SIZE = 24

const FILTER_STALE_TIME = 5 * 60 * 1000

export function battlesSearchQueryOptions(input: {
  query: string
  sortBy: BattlesSortOption
  page: number
  leagueId?: string
  eventId?: string
}) {
  const query = input.query.trim()

  return queryOptions({
    ...apiQueryDefaults,
    queryKey: [
      'battles',
      query,
      input.sortBy,
      input.page,
      input.leagueId ?? '',
      input.eventId ?? '',
    ],
    queryFn: () =>
      queryBattles({
        query,
        sortBy: input.sortBy,
        limit: BATTLES_PAGE_SIZE,
        offset: (input.page - 1) * BATTLES_PAGE_SIZE,
        leagueId: input.leagueId,
        eventId: input.eventId,
      }),
  })
}

export function emceesSearchQueryOptions(input: {
  query: string
  sortBy: EmceesSortOption
  page: number
  limit?: number
}) {
  const query = input.query.trim()
  const limit = input.limit ?? EMCEES_PAGE_SIZE

  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['emcees', query, input.sortBy, input.page, limit],
    queryFn: () =>
      queryEmcees({
        query,
        sortBy: input.sortBy,
        limit,
        offset: (input.page - 1) * limit,
      }),
  })
}

export function eventsSearchQueryOptions(input: {
  query: string
  sortBy: EventsSortOption
  page: number
  leagueId?: string
}) {
  const query = input.query.trim()

  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['events', query, input.sortBy, input.page, input.leagueId ?? ''],
    queryFn: () =>
      queryEvents({
        query,
        sortBy: input.sortBy,
        limit: EVENTS_PAGE_SIZE,
        offset: (input.page - 1) * EVENTS_PAGE_SIZE,
        leagueId: input.leagueId,
      }),
  })
}

export function battleFilterLeaguesQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['battle-filter-leagues'],
    queryFn: () => queryLeaguesForFilter(),
    staleTime: FILTER_STALE_TIME,
  })
}

export function battleFilterEventsQueryOptions(leagueId?: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['battle-filter-events', leagueId ?? ''],
    queryFn: () => queryEventsForFilter(leagueId),
    staleTime: FILTER_STALE_TIME,
  })
}

export function eventFilterLeaguesQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event-filter-leagues'],
    queryFn: () => queryLeaguesForFilter(),
    staleTime: FILTER_STALE_TIME,
  })
}
