import { queryOptions } from '@tanstack/react-query'

import { fetchEventBySlugOrId } from '../queries/events'
import { apiQueryDefaults } from './defaults'

export function eventDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event', slugOrId],
    queryFn: () => fetchEventBySlugOrId(slugOrId),
  })
}
