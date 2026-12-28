import { describe, expect, it } from 'vitest'
import { HOME_HIDDEN_VENUE_IDS, HOME_VENUES, homeVenues } from './home-venues'

const venues = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ _id: `loc_${index}` }))
const hidden = HOME_HIDDEN_VENUE_IDS.map((_id) => ({ _id }))

describe('homeVenues', () => {
  it('fills the places of hidden venues with the next busiest', () => {
    const [first, ...rest] = venues(HOME_VENUES)
    expect(homeVenues([first, ...hidden, ...rest])).toEqual([first, ...rest])
  })

  it('keeps to the limit when no hidden venue ranks', () => {
    expect(homeVenues(venues(HOME_VENUES + 2))).toEqual(venues(HOME_VENUES))
  })

  it('is empty when only hidden venues are frequent', () => {
    expect(homeVenues(hidden)).toEqual([])
  })
})
