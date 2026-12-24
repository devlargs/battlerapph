import { describe, expect, it } from 'vitest'
import { venueSummary } from './venue-summary'

const event = (name: string, date: string | null) => ({ _id: name, name, slug: null, date })
const emcee = (alias: string, battleCount: number) => ({ _id: alias, alias, slug: null, battleCount })

describe('venueSummary', () => {
  it('counts, spans the years and names the first and latest event', () => {
    const summary = venueSummary(
      [
        event('Ahon 16 Day 2', '2024-12-14T00:00:00Z'),
        event('Ahon 16 Day 1', '2024-12-14T00:00:00Z'),
        event('Opening', '2015-03-01T00:00:00Z'),
        event('Undated', null),
      ],
      { battleCount: 80, topEmcees: [emcee('A', 9), emcee('B', 2), emcee('C', 1)] },
    )
    expect(summary?.counts).toBe('4 events and 80 battles from 2015 to 2024')
    expect(summary?.firstEvent?.name).toBe('Opening')
    expect(summary?.latestEvent?.name).toBe('Ahon 16 Day 2')
    expect(summary?.hasRegulars).toBe(true)
    expect(summary?.emcees.map((entry) => entry.alias)).toEqual(['A', 'B'])
  })

  it('names a single event once and calls nobody a regular', () => {
    const summary = venueSummary([event('Only', '2019-05-01T00:00:00Z')], {
      battleCount: 1,
      topEmcees: [emcee('A', 1), emcee('B', 1)],
    })
    expect(summary).toMatchObject({ counts: '1 event and 1 battle in 2019', firstEvent: null, hasRegulars: false })
    expect(summary?.latestEvent?.name).toBe('Only')
    expect(summary?.emcees).toHaveLength(2)
  })

  it('leaves out what is not known', () => {
    expect(venueSummary([event('Undated', null)], null)).toEqual({
      counts: '1 event',
      firstEvent: null,
      latestEvent: null,
      emcees: [],
      hasRegulars: false,
    })
    expect(venueSummary([], { battleCount: 0, topEmcees: [] })).toBeNull()
  })
})
