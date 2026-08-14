import {
  fetchEventsByLocation,
  fetchLocation,
  fetchLocations,
} from '#/services/graphql/locations'
import { useApiQuery } from '#/utils/query-helpers'

export function useLocations(limit = 100) {
  return useApiQuery({
    queryKey: ['locations', limit],
    queryFn: () => fetchLocations(limit),
  })
}

export function useLocationDetail(handle: string) {
  const locationQuery = useApiQuery({
    queryKey: ['location', handle],
    queryFn: () => fetchLocation(handle),
    enabled: Boolean(handle),
  })

  const locationId = locationQuery.data?._id

  const eventsQuery = useApiQuery({
    queryKey: ['location-events', locationId ?? ''],
    queryFn: () => fetchEventsByLocation(locationId as string),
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
