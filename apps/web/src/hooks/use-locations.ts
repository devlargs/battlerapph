import {
  locationDetailQueryOptions,
  locationEventsQueryOptions,
  LOCATIONS_DEFAULT_LIMIT,
  locationsQueryOptions,
  topLocationsQueryOptions,
} from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useLocations(limit = LOCATIONS_DEFAULT_LIMIT) {
  return useApiQuery(locationsQueryOptions(limit))
}

export function useTopLocations() {
  return useApiQuery(topLocationsQueryOptions())
}

export function useLocationDetail(handle: string) {
  const locationQuery = useApiQuery({
    ...locationDetailQueryOptions(handle),
    enabled: Boolean(handle),
  })

  const locationId = locationQuery.data?._id

  const eventsQuery = useApiQuery({
    ...locationEventsQueryOptions(locationId),
    enabled: Boolean(locationId),
  })

  return {
    location: locationQuery.data ?? null,
    events: eventsQuery.data ?? [],
    isLoading: locationQuery.isLoading,
    isEventsLoading: eventsQuery.isLoading,
    isError: locationQuery.isError,
    error: locationQuery.error,
  }
}
