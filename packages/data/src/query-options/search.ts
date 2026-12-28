import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'

import {
  queryEventsForFilter,
  queryLeaguesForFilter,
} from '../queries/filters'
import {
  queryBattles,
  type BattlesSortOption,
} from '../queries/battles'
import {
  queryEmcees,
  queryRandomEmceeNames,
  RANDOM_EMCEE_NAMES_LIMIT,
  type EmceesSortOption,
} from '../queries/emcees'
import { queryEvents, type EventsSortOption } from '../queries/events'
import { queryVerseLines } from '../queries/omnisearch'
import type { VerseLinesCursor } from '../types/search'
import { apiQueryDefaults } from './defaults'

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
  limit?: number
}) {
  const query = input.query.trim()
  const limit = input.limit ?? BATTLES_PAGE_SIZE

  return queryOptions({
    ...apiQueryDefaults,
    queryKey: [
      'battles',
      query,
      input.sortBy,
      input.page,
      input.leagueId ?? '',
      input.eventId ?? '',
      limit,
    ],
    queryFn: () =>
      queryBattles({
        query,
        sortBy: input.sortBy,
        limit,
        offset: (input.page - 1) * limit,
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
  letter?: string
  leagueId?: string
}) {
  const query = input.query.trim()
  const limit = input.limit ?? EMCEES_PAGE_SIZE

  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['emcees', query, input.sortBy, input.page, limit, input.letter ?? '', input.leagueId ?? ''],
    queryFn: () =>
      queryEmcees({
        query,
        sortBy: input.sortBy,
        limit,
        offset: (input.page - 1) * limit,
        letter: input.letter,
        leagueId: input.leagueId,
      }),
  })
}

export function randomEmceeNamesQueryOptions(
  limit: number = RANDOM_EMCEE_NAMES_LIMIT,
) {
  return queryOptions({
    ...apiQueryDefaults,
    staleTime: 0,
    refetchOnMount: 'always',
    queryKey: ['emcees', 'random-names', limit],
    queryFn: () => queryRandomEmceeNames(limit),
  })
}

export function eventsSearchQueryOptions(input: {
  query: string
  sortBy: EventsSortOption
  page: number
  leagueId?: string
  year?: number
  limit?: number
}) {
  const query = input.query.trim()
  const limit = input.limit ?? EVENTS_PAGE_SIZE

  return queryOptions({
    ...apiQueryDefaults,
    queryKey: [
      'events',
      query,
      input.sortBy,
      input.page,
      input.leagueId ?? '',
      input.year ?? 0,
      limit,
    ],
    queryFn: () =>
      queryEvents({
        query,
        sortBy: input.sortBy,
        limit,
        offset: (input.page - 1) * limit,
        leagueId: input.leagueId,
        year: input.year,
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

export function verseLinesInfiniteQueryOptions(query: string) {
  const q = query.trim()

  return infiniteQueryOptions({
    ...apiQueryDefaults,
    staleTime: 30_000,
    queryKey: ['verse-lines', q],
    queryFn: ({ pageParam }) => queryVerseLines(q, pageParam),
    initialPageParam: null as VerseLinesCursor | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: q.length >= 2,
  })
}
