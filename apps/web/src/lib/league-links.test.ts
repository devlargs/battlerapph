import { describe, expect, it } from 'vitest'
import { leagueEventsHref } from '#/lib/league-links'

describe('leagueEventsHref', () => {
  it('links to the events list filtered by league id', () => {
    expect(leagueEventsHref('lg_1')).toBe('/events?league=lg_1')
  })

  it('encodes the id', () => {
    expect(leagueEventsHref('a b&c')).toBe('/events?league=a%20b%26c')
  })
})
