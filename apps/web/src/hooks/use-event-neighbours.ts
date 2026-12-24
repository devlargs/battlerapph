import { eventNeighboursQueryOptions } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useEventNeighbours(eventId: string | undefined) {
  return useApiQuery({
    ...eventNeighboursQueryOptions(eventId),
    enabled: Boolean(eventId),
  }).data
}
