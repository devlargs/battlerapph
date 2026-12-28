import { queryOptions } from '@tanstack/react-query'

import { fetchEventBySlugOrId, fetchEventNeighbours, fetchEventYears } from '../queries/events'
import { apiQueryDefaults } from './defaults'

export function eventDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event', slugOrId],
    queryFn: () => fetchEventBySlugOrId(slugOrId),
  })
}

export function eventNeighboursQueryOptions(eventId: string | undefined) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event-neighbours', eventId],
    queryFn: () => fetchEventNeighbours(eventId as string),
  })
}

export function eventYearsQueryOptions(leagueId = '') {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event-years', leagueId],
    queryFn: () => fetchEventYears(leagueId),
  })
}
