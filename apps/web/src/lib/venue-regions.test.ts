import { describe, expect, it } from 'vitest'
import { groupVenuesByRegion, NO_REGION, venueEventSummary } from './venue-regions'

const venue = (name: string, region: string | null, province: string | null = null) => ({ name, region, province })

describe('groupVenuesByRegion', () => {
  it('puts the region with the most venues first and unknown regions last', () => {
    const groups = groupVenuesByRegion([
      venue('Mystery Bar', null),
      venue('Mystery Gym', null),
      venue('Mystery Hall', ''),
      venue('Party Piknikan', 'Central Luzon', 'Pampanga'),
      venue('Raised 21', 'Central Visayas', 'Cebu'),
      venue('acacia Hall', 'Central Visayas', 'Cebu'),
      venue('Hayahay', 'Central Visayas', 'Negros Oriental'),
      venue('Texas Cockpit', 'CALABARZON', 'Rizal'),
    ])
    expect(groups.map((group) => group.name)).toEqual(['Central Visayas', 'CALABARZON', 'Central Luzon', NO_REGION])
    expect(groups[0]).toMatchObject({ id: 'central-visayas', provinces: ['Cebu', 'Negros Oriental'] })
    expect(groups[0].venues.map((entry) => entry.name)).toEqual(['acacia Hall', 'Hayahay', 'Raised 21'])
    expect(groups[3].venues).toHaveLength(3)
  })
})

describe('venueEventSummary', () => {
  const held = (eventCount: number, firstEventYear: number | null, lastEventYear: number | null) =>
    venueEventSummary({ eventCount, firstEventYear, lastEventYear })

  it('gives the count and the years', () => {
    expect(held(12, 2015, 2024)).toBe('12 events, 2015 to 2024')
    expect(held(1, 2019, 2019)).toBe('1 event, 2019')
    expect(held(2, null, null)).toBe('2 events')
    expect(held(0, null, null)).toBe('No events recorded')
  })
})
