import { describe, expect, it } from 'vitest'
import type { TournamentDetail } from '@battlerapph/data'
import {
  bracketBattles,
  buildBracketView,
  formatTournamentDates,
  isChampionSide,
  matchBattleName,
  tournamentSummary,
} from './tournament-view'

const tournament: TournamentDetail = {
  _id: 'trn_1',
  name: 'Cup',
  slug: 'cup',
  image: null,
  type: 'ONE_VS_ONE',
  size: 4,
  isComplete: true,
  league: null,
  yearCommenced: 2026,
  startDate: '2026-04-05T00:00:00Z',
  endDate: '2026-11-14T00:00:00Z',
  updatedAt: null,
  matches: [
    { round: 1, position: 1, battleId: 'btl_1', winnerSide: 1 },
    { round: 1, position: 2, battleId: null, winnerSide: 1 },
    { round: 2, position: 1, battleId: 'btl_2', winnerSide: 2 },
  ],
  entrants: [
    { emceeId: 'a', position: 1, side: 1, slot: 0 },
    { emceeId: 'b', position: 1, side: 2, slot: 0 },
    { emceeId: 'c', position: 2, side: 1, slot: 0 },
    { emceeId: 'd', position: 2, side: 2, slot: 0 },
  ],
  emcees: [
    { _id: 'a', alias: 'Shehyee', slug: 'shehyee', image: null },
    { _id: 'b', alias: 'Bagsik', slug: 'bagsik', image: null },
    { _id: 'c', alias: 'Slockone', slug: 'slockone', image: null },
    { _id: 'd', alias: 'Kregga', slug: 'kregga', image: null },
  ],
  battles: [
    { _id: 'btl_1', name: 'Shehyee vs Bagsik', slug: 'shehyee-vs-bagsik' },
    { _id: 'btl_2', name: 'Shehyee vs Slockone', slug: 'shehyee-vs-slockone' },
  ],
  venues: [],
  previous: null,
  next: null,
}

describe('formatTournamentDates', () => {
  it('shows the months the tournament ran', () => {
    expect(formatTournamentDates('2026-04-05T00:00:00Z', '2026-11-14T00:00:00Z')).toBe(
      'Apr 2026 – Nov 2026',
    )
    expect(formatTournamentDates('2026-04-05T00:00:00Z', '2026-04-20T00:00:00Z')).toBe('Apr 2026')
  })

  it('says TBA without dates', () => {
    expect(formatTournamentDates(null, null)).toBe('Dates TBA')
  })
})

describe('buildBracketView', () => {
  it('fills later rounds from winners and names the champion', () => {
    const view = buildBracketView(tournament, false)
    const final = view.matches.get('2:1')
    expect(final?.sides.map((side) => side.map((emcee) => emcee.alias))).toEqual([
      ['Shehyee'],
      ['Slockone'],
    ])
    expect(final?.battle?.slug).toBe('shehyee-vs-slockone')
    expect(view.champion?.map((emcee) => emcee.alias)).toEqual(['Slockone'])
  })

  it('hides winners, later sides, later battles and the champion', () => {
    const view = buildBracketView(tournament, true)
    expect(view.champion).toBeNull()
    expect(view.matches.get('1:1')?.winnerSide).toBeNull()
    expect(view.matches.get('1:1')?.battle?._id).toBe('btl_1')
    expect(view.matches.get('2:1')?.sides).toEqual([[], []])
    expect(view.matches.get('2:1')?.battle).toBeNull()
  })
})

describe('tournamentSummary', () => {
  it('names the champion, the runner-up and the semifinalists', () => {
    expect(tournamentSummary(tournament, buildBracketView(tournament, false))).toBe(
      'Slockone won Cup, beating Shehyee in the final. Semifinalists: Bagsik, Kregga.',
    )
  })

  it('says nothing while results are hidden or undecided', () => {
    expect(tournamentSummary(tournament, buildBracketView(tournament, true))).toBeNull()
    const undecided = { ...tournament, matches: tournament.matches.slice(0, 2) }
    expect(tournamentSummary(undecided, buildBracketView(undecided, false))).toBeNull()
  })
})

describe('bracket battles', () => {
  it('drops only a tournament ending from the battle name', () => {
    expect(matchBattleName('Aklas vs J-Lem - Isabuhay Tournament')).toBe('Aklas vs J-Lem')
    expect(matchBattleName('BLKD vs Flict-G')).toBe('BLKD vs Flict-G')
  })

  it('lists battles from the opening round to the final', () => {
    const shuffled = { ...tournament, matches: [...tournament.matches].reverse() }
    expect(bracketBattles(buildBracketView(shuffled, false)).map((battle) => battle._id)).toEqual([
      'btl_1',
      'btl_2',
    ])
  })
})

describe('isChampionSide', () => {
  const champions = (hidden: boolean) => {
    const view = buildBracketView(tournament, hidden)
    return [...view.matches.values()].map((match) =>
      match.sides.map((side) => isChampionSide(view, side)),
    )
  }

  it('finds the side the champion was on in each match they played', () => {
    expect(champions(false)).toEqual([
      [false, false],
      [true, false],
      [false, true],
    ])
  })

  it('finds nobody while results are hidden', () => {
    expect(champions(true).flat()).not.toContain(true)
  })
})
