import { describe, expect, it } from 'vitest'
import { leagueEventsHref, leaguePath } from '../index'

describe('leagueEventsHref', () => {
  it('links to the events list filtered by league id', () => {
    expect(leagueEventsHref('lg_1')).toBe('/events?league=lg_1')
  })

  it('encodes the id', () => {
    expect(leagueEventsHref('a b&c')).toBe('/events?league=a%20b%26c')
  })
})

describe('leaguePath', () => {
  it('uses the slug, or the id when there is none', () => {
    expect(leaguePath({ _id: 'lg_1', slug: 'fliptop' })).toBe('/leagues/fliptop')
    expect(leaguePath({ _id: 'lg_1', slug: null })).toBe('/leagues/lg_1')
  })
})
