import { useMemo } from 'react'
import { eventBattlesQueryOptions, eventDetailQueryOptions, mostViewedFirst } from '@battlerapph/data'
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

  const battles = useMemo(() => mostViewedFirst(battlesQuery.data ?? []), [battlesQuery.data])

  return {
    event: eventQuery.data,
    battles,
    isLoading: eventQuery.isLoading,
    isBattlesLoading: battlesQuery.isLoading,
    isBattlesError: battlesQuery.isLoadingError,
    retryBattles: () => void battlesQuery.refetch(),
    isError: eventQuery.isError,
    error: eventQuery.error,
  }
}
