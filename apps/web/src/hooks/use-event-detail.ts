import { eventBattlesQueryOptions } from '#/services/query-options/battles'
import { eventDetailQueryOptions } from '#/services/query-options/events'
import { useApiQuery } from '#/utils/query-helpers'

export function useEventDetail(slugOrId: string) {
  const eventQuery = useApiQuery({
    ...eventDetailQueryOptions(slugOrId),
    enabled: Boolean(slugOrId),
  })

  const eventId = eventQuery.data?._id

  const battlesQuery = useApiQuery({
    ...eventBattlesQueryOptions(eventId),
    enabled: Boolean(eventId),
  })

  return {
    event: eventQuery.data,
    battles: battlesQuery.data ?? [],
    isLoading: eventQuery.isLoading,
    isBattlesLoading: battlesQuery.isLoading,
    isError: eventQuery.isError,
    error: eventQuery.error,
  }
}
