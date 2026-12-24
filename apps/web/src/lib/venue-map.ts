import type { LocationDetail } from '@battlerapph/data'
import {
  isGoogleMapsLink,
  isMapEmbedUrl,
  mapEmbedPlace,
  type MapCoordinates,
} from '@battlerapph/utils'

export type VenueMap = {
  embedUrl: string | null
  linkUrl: string | null
  coordinates: MapCoordinates | null
}

export function venueMap(
  location: Pick<LocationDetail, 'googleEmbedUrl' | 'googleMapsUrl'>,
): VenueMap {
  const { googleEmbedUrl, googleMapsUrl } = location
  const place = mapEmbedPlace(googleEmbedUrl)
  const storedLink = [googleMapsUrl, googleEmbedUrl].find(isGoogleMapsLink)
  return {
    embedUrl: isMapEmbedUrl(googleEmbedUrl) ? googleEmbedUrl : null,
    linkUrl: storedLink ?? place.placeUrl,
    coordinates: place.coordinates,
  }
}
