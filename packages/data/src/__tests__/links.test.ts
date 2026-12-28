import { describe, expect, it } from 'vitest'
import { findLeague, leagueEventsHref, leagueHandle, leaguePath } from '../index'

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

describe('leagues named in an address', () => {
  const motus = { _id: 'lg_1', slug: 'motus' }
  const unnamed = { _id: 'lg_2', slug: null }

  it('uses the slug, or the id without one', () => {
    expect([leagueHandle(motus), leagueHandle(unnamed)]).toEqual(['motus', 'lg_2'])
  })

  it('finds a league by slug or by id', () => {
    const leagues = [motus, unnamed]
    expect(findLeague(leagues, 'motus')).toBe(motus)
    expect(findLeague(leagues, 'lg_1')).toBe(motus)
    expect(findLeague(leagues, 'nobody')).toBeUndefined()
  })
})
