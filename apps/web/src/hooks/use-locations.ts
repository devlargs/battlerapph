import {
  locationDetailQueryOptions,
  locationEventsQueryOptions,
  LOCATIONS_DEFAULT_LIMIT,
  locationsQueryOptions,
  locationStatsQueryOptions,
} from '@battlerapph/data'
import { homeVenuesQueryOptions } from '#/lib/home-venues'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useLocations(limit = LOCATIONS_DEFAULT_LIMIT) {
  return useArchiveQuery(locationsQueryOptions(limit))
}

export function useHomeVenues() {
  return useArchiveQuery(homeVenuesQueryOptions())
}

export function useLocationDetail(handle: string) {
  const locationQuery = useArchiveQuery({
    ...locationDetailQueryOptions(handle),
    enabled: Boolean(handle),
  })

  const locationId = locationQuery.data?._id

  const eventsQuery = useArchiveQuery({
    ...locationEventsQueryOptions(locationId),
    enabled: Boolean(locationId),
  })

  const statsQuery = useArchiveQuery({
    ...locationStatsQueryOptions(locationId),
    enabled: Boolean(locationId),
  })

  return {
    location: locationQuery.data ?? null,
    events: eventsQuery.data ?? [],
    stats: statsQuery.data ?? null,
    isLoading: locationQuery.isLoading,
    isEventsLoading: eventsQuery.isLoading,
    isEventsError: eventsQuery.isLoadingError,
    retryEvents: () => void eventsQuery.refetch(),
    isError: locationQuery.isError,
    error: locationQuery.error,
  }
}
