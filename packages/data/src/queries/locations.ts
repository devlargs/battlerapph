import { callRpc } from '../client'
import type {
  LocationDetail,
  LocationEvent,
  LocationLineups,
  LocationListItem,
  LocationStats,
  LocationSummary,
  TopLocation,
} from '../types/location'

export type LocationsResult = {
  locations: LocationListItem[]
  totalCount: number
}

export async function fetchLocations(limit = 100): Promise<LocationsResult> {
  return callRpc<LocationsResult>('web_locations', { p_limit: limit, p_offset: 0 })
}

export type TopLocationsResult = {
  locations: TopLocation[]
  totalCount: number
}

export async function fetchTopLocations(limit = 8, minEvents = 2): Promise<TopLocationsResult> {
  return callRpc<TopLocationsResult>('web_top_locations', {
    p_limit: limit,
    p_min_events: minEvents,
  })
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

export async function fetchLocationStats(locationId: string): Promise<LocationStats> {
  return callRpc<LocationStats>('web_location_stats', { p_location_id: locationId })
}

/** Who performed at each of the venue's latest events, keyed by event id. */
export async function fetchLocationLineups(
  locationId: string,
  limit = 20,
): Promise<LocationLineups> {
  return callRpc<LocationLineups>('web_location_lineups', {
    p_location_id: locationId,
    p_limit: limit,
  })
}

export function locationPath(location: Pick<LocationSummary, '_id' | 'slug'>): string {
  return `/locations/${location.slug ?? location._id}`
}

export function formatLocationPlace(
  location: Pick<LocationSummary, 'province' | 'region'>,
): string {
  return [location.province, location.region].filter(Boolean).join(' · ')
}
