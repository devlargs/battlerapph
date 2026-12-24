import type { LocationListItem } from '@battlerapph/data'

export const NO_REGION = 'Region not recorded'

export type VenueRegion<T> = {
  id: string
  name: string
  provinces: string[]
  venues: T[]
}

function regionId(name: string): string {
  return name
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
}

type Groupable = Pick<LocationListItem, 'name' | 'region' | 'province'>

export function groupVenuesByRegion<T extends Groupable>(venues: T[]): VenueRegion<T>[] {
  const groups = new Map<string, T[]>()
  for (const venue of venues) {
    const name = venue.region?.trim() || NO_REGION
    groups.set(name, [...(groups.get(name) ?? []), venue])
  }

  return [...groups]
    .map(([name, group]) => ({
      id: regionId(name),
      name,
      provinces: [...new Set(group.map((venue) => venue.province).filter((p): p is string => Boolean(p)))].sort(),
      venues: group.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })),
    }))
    .sort(
      (a, b) =>
        Number(a.name === NO_REGION) - Number(b.name === NO_REGION) ||
        b.venues.length - a.venues.length ||
        a.name.localeCompare(b.name),
    )
}

export function venueEventSummary(
  venue: Pick<LocationListItem, 'eventCount' | 'firstEventYear' | 'lastEventYear'>,
): string {
  const { eventCount, firstEventYear: first, lastEventYear: last } = venue
  if (!eventCount) return 'No events recorded'
  const count = `${eventCount} ${eventCount === 1 ? 'event' : 'events'}`
  if (!first || !last) return count
  return `${count}, ${first === last ? first : `${first} to ${last}`}`
}
