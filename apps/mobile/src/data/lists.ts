import { infiniteQueryOptions } from '@tanstack/react-query';
import {
  BATTLES_PAGE_SIZE,
  EMCEES_PAGE_SIZE,
  EVENTS_PAGE_SIZE,
  apiQueryDefaults,
  queryBattles,
  queryEmcees,
  queryEvents,
  type BattlesSortOption,
  type EmceesSortOption,
  type EventsSortOption,
} from '@battlerapph/data';
import { nextPageParam } from '#/lib/paging';

const offsetOf = (page: number, size: number) => (page - 1) * size;

export function battlesListQuery(input: { q: string; sort: BattlesSortOption }) {
  const query = input.q.trim();
  return infiniteQueryOptions({
    ...apiQueryDefaults,
    queryKey: ['battles-list', query, input.sort],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      queryBattles({
        query,
        sortBy: input.sort,
        limit: BATTLES_PAGE_SIZE,
        offset: offsetOf(pageParam, BATTLES_PAGE_SIZE),
      }),
    getNextPageParam: nextPageParam,
  });
}

export function emceesListQuery(input: { q: string; sort: EmceesSortOption }) {
  const query = input.q.trim();
  return infiniteQueryOptions({
    ...apiQueryDefaults,
    queryKey: ['emcees-list', query, input.sort],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      queryEmcees({
        query,
        sortBy: input.sort,
        limit: EMCEES_PAGE_SIZE,
        offset: offsetOf(pageParam, EMCEES_PAGE_SIZE),
      }),
    getNextPageParam: nextPageParam,
  });
}

export function eventsListQuery(input: { q: string; sort: EventsSortOption; league: string }) {
  const query = input.q.trim();
  return infiniteQueryOptions({
    ...apiQueryDefaults,
    queryKey: ['events-list', query, input.sort, input.league],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      queryEvents({
        query,
        sortBy: input.sort,
        leagueId: input.league || undefined,
        limit: EVENTS_PAGE_SIZE,
        offset: offsetOf(pageParam, EVENTS_PAGE_SIZE),
      }),
    getNextPageParam: nextPageParam,
  });
}
