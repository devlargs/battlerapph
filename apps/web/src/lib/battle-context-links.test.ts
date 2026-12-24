import { describe, expect, it } from 'vitest'
import { battleContextLinks } from '@battlerapph/data'

const event = {
  _id: 'ev_1',
  name: 'Tectonics',
  date: '2011-05-24',
}

describe('battleContextLinks', () => {
  it('uses the event slug and league slug', () => {
    expect(
      battleContextLinks({
        ...event,
        slug: 'tectonics',
        league: { _id: 'lg_1', name: 'FlipTop', slug: 'fliptop' },
      }),
    ).toEqual({ eventHandle: 'tectonics', leagueHandle: 'fliptop' })
  })

  it('falls back to the event id when there is no slug', () => {
    expect(battleContextLinks({ ...event, slug: null }).eventHandle).toBe('ev_1')
  })

  it('has no league handle when the league is unknown', () => {
    expect(battleContextLinks({ ...event, league: null }).leagueHandle).toBeUndefined()
  })
})
