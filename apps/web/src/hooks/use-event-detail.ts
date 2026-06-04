import { fetchEventBattles } from '#/services/graphql/battles'
import { fetchEventBySlugOrId } from '#/services/graphql/events'
import { useApiQuery } from '#/utils/query-helpers'

export function useEventDetail(slugOrId: string) {
  const eventQuery = useApiQuery({
    queryKey: ['event', slugOrId],
    queryFn: () => fetchEventBySlugOrId(slugOrId),
    enabled: Boolean(slugOrId),
  })

  const eventId = eventQuery.data?._id

  const battlesQuery = useApiQuery({
    queryKey: ['event-battles', eventId],
    queryFn: () => fetchEventBattles(eventId!),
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
