import { queryOptions } from '@tanstack/react-query'

import { fetchEventBySlugOrId, fetchEventYears } from '../queries/events'
import { apiQueryDefaults } from './defaults'

export function eventDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event', slugOrId],
    queryFn: () => fetchEventBySlugOrId(slugOrId),
  })
}

export function eventYearsQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event-years'],
    queryFn: () => fetchEventYears(),
  })
}
