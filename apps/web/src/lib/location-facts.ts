import type { LocationDetail } from '@battlerapph/data'
import { venueMap } from '#/lib/venue-map'

export type FactChoice = {
  label: string
  listed: string
}

const NOT_RECORDED = 'Not recorded'

export function locationFactChoices(
  location: Pick<LocationDetail, 'name' | 'region' | 'province' | 'address' | 'imageSource' | 'googleEmbedUrl' | 'googleMapsUrl'>,
  eventCount: number | null,
): FactChoice[] {
  const map = venueMap(location)
  return [
    { label: 'Venue name', listed: location.name || NOT_RECORDED },
    { label: 'Region', listed: location.region || NOT_RECORDED },
    { label: 'Province', listed: location.province || NOT_RECORDED },
    { label: 'Address', listed: location.address || NOT_RECORDED },
    { label: 'Picture', listed: location.imageSource ? 'Shown' : 'No picture' },
    { label: 'Map', listed: map.embedUrl ? 'Shown' : map.linkUrl ? 'Link only' : 'No map' },
    {
      label: 'Events held here',
      listed:
        eventCount === null
          ? 'Loading…'
          : eventCount === 0
            ? 'No events logged yet'
            : `${eventCount} event${eventCount === 1 ? '' : 's'}`,
    },
  ]
}
