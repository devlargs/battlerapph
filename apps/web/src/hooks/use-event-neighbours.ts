import { eventNeighboursQueryOptions } from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useEventNeighbours(eventId: string | undefined) {
  return useArchiveQuery({
    ...eventNeighboursQueryOptions(eventId),
    enabled: Boolean(eventId),
  }).data
}
