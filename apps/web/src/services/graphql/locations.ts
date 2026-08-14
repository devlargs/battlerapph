import {
  GET_EVENTS_BY_LOCATION,
  GET_LOCATION_BY_ID,
  GET_LOCATION_BY_SLUG,
  GET_LOCATIONS,
} from '#/services/graphql/queries/locations'
import type {
  LocationDetail,
  LocationEvent,
  LocationSummary,
} from '#/services/graphql/types/location'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

export type LocationsResult = {
  locations: LocationSummary[]
  totalCount: number
}

type LocationsResponse = {
  locations: {
    pageInfo: { totalCount: number; totalPages: number; currentPage: number }
    edges: { node: LocationSummary }[]
  } | null
}

export async function fetchLocations(limit = 100): Promise<LocationsResult> {
  const data = await fetchGraphQL<
    LocationsResponse,
    { filters: { limit: number; page: number; sortBy: string; sortOrder: string } }
  >(GET_LOCATIONS, {
    filters: { limit, page: 1, sortBy: 'name', sortOrder: 'asc' },
  })

  const connection = data.locations
  return {
    locations: (connection?.edges ?? []).map((edge) => edge.node).filter(Boolean),
    totalCount: connection?.pageInfo.totalCount ?? 0,
  }
}

/** Slugs are the canonical handle; ids are the fallback for un-slugged rows. */
export async function fetchLocation(handle: string): Promise<LocationDetail | null> {
  if (handle.startsWith('loc_')) {
    const data = await fetchGraphQL<
      { location: LocationDetail | null },
      { id: string }
    >(GET_LOCATION_BY_ID, { id: handle })
    return data.location ?? null
  }

  const data = await fetchGraphQL<
    { locationBySlug: LocationDetail | null },
    { slug: string }
  >(GET_LOCATION_BY_SLUG, { slug: handle })
  return data.locationBySlug ?? null
}

export async function fetchEventsByLocation(
  locationId: string,
): Promise<LocationEvent[]> {
  const data = await fetchGraphQL<
    { getEventByLocation: LocationEvent[] | null },
    { locationId: string }
  >(GET_EVENTS_BY_LOCATION, { locationId })
  return data.getEventByLocation ?? []
}

export function locationPath(location: Pick<LocationSummary, '_id' | 'slug'>): string {
  return `/locations/${location.slug ?? location._id}`
}

/** "Cebu City · Central Visayas" — drops either half when it is missing. */
export function formatLocationPlace(
  location: Pick<LocationSummary, 'province' | 'region'>,
): string {
  return [location.province, location.region].filter(Boolean).join(' · ')
}
