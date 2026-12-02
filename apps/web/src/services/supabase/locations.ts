import { callRpc } from '#/services/supabase/client'
import type {
  LocationDetail,
  LocationEvent,
  LocationSummary,
} from '#/services/supabase/types/location'

export type LocationsResult = {
  locations: LocationSummary[]
  totalCount: number
}

export async function fetchLocations(limit = 100): Promise<LocationsResult> {
  return callRpc<LocationsResult>('web_locations', { p_limit: limit, p_offset: 0 })
}

export async function fetchLocation(handle: string): Promise<LocationDetail | null> {
  return callRpc<LocationDetail | null>('web_location_detail', { p_handle: handle })
}

export async function fetchEventsByLocation(
  locationId: string,
): Promise<LocationEvent[]> {
  const events = await callRpc<LocationEvent[] | null>('web_location_events', {
    p_location_id: locationId,
  })
  return events ?? []
}

export function locationPath(location: Pick<LocationSummary, '_id' | 'slug'>): string {
  return `/locations/${location.slug ?? location._id}`
}

export function formatLocationPlace(
  location: Pick<LocationSummary, 'province' | 'region'>,
): string {
  return [location.province, location.region].filter(Boolean).join(' · ')
}
