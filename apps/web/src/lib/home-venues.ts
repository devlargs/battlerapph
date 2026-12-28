import { topLocationsQueryOptions } from '@battlerapph/data'

export const HOME_VENUES = 8

const BARAKS_ID = 'loc_6007a5c6-34fa-4fe9-8c9b-9301a07ccf14'
const UNDISCLOSED_LOCATION_ID = 'loc_278dd079-e3b1-4bcd-b458-a91c82331aef'

export const HOME_HIDDEN_VENUE_IDS: readonly string[] = [BARAKS_ID, UNDISCLOSED_LOCATION_ID]

export function homeVenuesQueryOptions() {
  return topLocationsQueryOptions(HOME_VENUES + HOME_HIDDEN_VENUE_IDS.length)
}

export function homeVenues<T extends { _id: string }>(venues: readonly T[]): T[] {
  return venues.filter((venue) => !HOME_HIDDEN_VENUE_IDS.includes(venue._id)).slice(0, HOME_VENUES)
}
