import { describe, expect, it } from 'vitest'
import { battleContextLinks } from '#/lib/battle-context-links'

const event = {
  _id: 'ev_1',
  name: 'Tectonics',
  date: '2011-05-24',
}

describe('battleContextLinks', () => {
  it('uses the event slug and league id', () => {
    expect(
      battleContextLinks({
        ...event,
        slug: 'tectonics',
        league: { _id: 'lg_1', name: 'Fliptop', slug: 'fliptop' },
      }),
    ).toEqual({ eventHandle: 'tectonics', leagueId: 'lg_1' })
  })

  it('falls back to the event id when there is no slug', () => {
    expect(battleContextLinks({ ...event, slug: null }).eventHandle).toBe('ev_1')
  })

  it('has no league id when the league is unknown', () => {
    expect(battleContextLinks({ ...event, league: null }).leagueId).toBeUndefined()
  })
})
