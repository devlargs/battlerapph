import { eventBattlesQueryOptions, eventDetailQueryOptions } from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useEventDetail(slugOrId: string) {
  const eventQuery = useArchiveQuery({
    ...eventDetailQueryOptions(slugOrId),
    enabled: Boolean(slugOrId),
  })

  const eventId = eventQuery.data?._id

  const battlesQuery = useArchiveQuery({
    ...eventBattlesQueryOptions(eventId),
    enabled: Boolean(eventId),
  })

  return {
    event: eventQuery.data,
    battles: battlesQuery.data ?? [],
    isLoading: eventQuery.isLoading,
    isBattlesLoading: battlesQuery.isLoading,
    isBattlesError: battlesQuery.isLoadingError,
    retryBattles: () => void battlesQuery.refetch(),
    isError: eventQuery.isError,
    error: eventQuery.error,
  }
}
