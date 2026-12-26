import { describe, expect, it } from 'vitest'
import { searchVenues } from './venue-search'

const NCR = 'National Capital Region'
const venues = [
  { name: 'B-Side', region: NCR, province: 'Metro Manila', address: 'Malugay Street, Makati City' },
  { name: 'Aseana Grounds', region: NCR, province: 'Metro Manila', address: 'Aseana Ave, Parañaque' },
  { name: 'Apollo Sports Bar', region: 'Central Visayas', province: 'Cebu', address: 'Mandaue City' },
  { name: "Kukuk's Nest", region: 'Central Visayas', province: 'Cebu', address: null },
  { name: 'Classroom Bar', region: null, province: null, address: null },
]

const found = (query: string) => searchVenues(venues, query).map((venue) => venue.name)

describe('searchVenues', () => {
  it.each([
    ['MAKATI', ['B-Side']],
    ['paranaque', ['Aseana Grounds']],
    ['PARAÑAQUE', ['Aseana Grounds']],
    ['b side', ['B-Side']],
    ['bside', ['B-Side']],
    ['b-side', ['B-Side']],
    ['kukuks', ["Kukuk's Nest"]],
    ['cebu bar', ['Apollo Sports Bar']],
    ['ncr', ['B-Side', 'Aseana Grounds']],
    ['central visayas', ['Apollo Sports Bar', "Kukuk's Nest"]],
    ['zzzz', []],
  ])('finds %s', (query, names) => {
    expect(found(query)).toEqual(names)
  })

  it('keeps every venue when nothing is typed', () => {
    expect(found('   ')).toHaveLength(venues.length)
  })
})
