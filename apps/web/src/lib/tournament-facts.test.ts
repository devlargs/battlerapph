import { describe, expect, it } from 'vitest'

import { tournamentFactChoices } from './tournament-facts'

const tournament = {
  name: 'Isabuhay 2026',
  league: { _id: 'lg_1', name: 'FlipTop' },
  type: 'ONE_VS_ONE',
  size: 16,
  yearCommenced: 2026,
  startDate: '2026-04-05T00:00:00.000Z',
  endDate: '2026-11-14T00:00:00.000Z',
  isComplete: true,
  image: 'poster.jpg',
  matches: [{ winnerSide: 1 }, { winnerSide: 2 }, { winnerSide: null }],
}

describe('tournamentFactChoices', () => {
  it('lists every fact with what the page shows', () => {
    const choices = tournamentFactChoices(tournament as never, { champion: 'Batas', resultsHidden: false })
    expect(choices.map((choice) => choice.label)).toEqual([
      'Tournament name',
      'League',
      'Format',
      'Bracket size',
      'Commenced',
      'Dates',
      'Status',
      'Champion',
      'Picture',
      'Bracket',
    ])
    const listed = Object.fromEntries(choices.map((choice) => [choice.label, choice.listed]))
    expect(listed).toMatchObject({
      'Tournament name': 'Isabuhay 2026',
      League: 'FlipTop',
      'Bracket size': '16 entrants',
      Commenced: '2026',
      Status: 'Complete',
      Champion: 'Batas',
      Picture: 'Shown',
      Bracket: '2 of 15 matches decided',
    })
  })

  it('never spoils hidden results and says what is missing', () => {
    const choices = tournamentFactChoices(
      { ...tournament, league: null, yearCommenced: null, image: null, startDate: null, endDate: null } as never,
      { champion: 'Batas', resultsHidden: true },
    )
    const listed = Object.fromEntries(choices.map((choice) => [choice.label, choice.listed]))
    expect(listed).toMatchObject({
      League: 'Not recorded',
      Commenced: 'Not recorded',
      Dates: 'Dates TBA',
      Champion: 'Hidden',
      Picture: 'No picture',
      Bracket: 'Results hidden',
    })
  })
})
