import { queryOptions } from '@tanstack/react-query'

import {
  fetchEventsByLocation,
  fetchLocation,
} from '#/services/supabase/locations'
import { apiQueryDefaults } from '#/services/query-options/defaults'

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
