import { queryOptions } from '@tanstack/react-query'

import {
  fetchEventsByLocation,
  fetchLocation,
} from '../queries/locations'
import { apiQueryDefaults } from './defaults'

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
