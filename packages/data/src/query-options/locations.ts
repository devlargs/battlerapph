import { queryOptions } from '@tanstack/react-query'

import {
  fetchEventsByLocation,
  fetchLocation,
  fetchLocationStats,
  fetchTopLocations,
} from '../queries/locations'
import { apiQueryDefaults } from './defaults'

export const TOP_LOCATIONS_DEFAULT_LIMIT = 8
export const TOP_LOCATIONS_MIN_EVENTS = 2

export function topLocationsQueryOptions(
  limit = TOP_LOCATIONS_DEFAULT_LIMIT,
  minEvents = TOP_LOCATIONS_MIN_EVENTS,
) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['top-locations', limit, minEvents],
    queryFn: () => fetchTopLocations(limit, minEvents),
  })
}

export function locationDetailQueryOptions(handle: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['location', handle],
    queryFn: () => fetchLocation(handle),
  })
}

export function locationEventsQueryOptions(locationId: string | undefined) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['location-events', locationId ?? ''],
    queryFn: () => fetchEventsByLocation(locationId as string),
  })
}

export function locationStatsQueryOptions(locationId: string | undefined) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['location-stats', locationId ?? ''],
    queryFn: () => fetchLocationStats(locationId as string),
  })
}
