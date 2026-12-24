import { describe, expect, it } from 'vitest'
import { emceeBattleFormats, emceeFormatRecords } from '../index'

const fliptop = { _id: 'lg_fliptop', name: 'FlipTop' }
const sunugan = { _id: 'lg_sunugan', name: 'Sunugan' }

function battle(
  type: string,
  winnerIds: string[],
  options: { promo?: boolean; league?: { _id: string; name: string } | null } = {},
) {
  return {
    type,
    promo: options.promo ?? false,
    winners: winnerIds.map((id) => ({ _id: id, alias: id })),
    event: {
      _id: 'ev_1',
      name: 'Event',
      date: '2026-01-01',
      league: options.league === undefined ? fliptop : options.league,
    },
  }
}

describe('emceeFormatRecords', () => {
  it('counts overall and each format in format order', () => {
    const records = emceeFormatRecords(
      [
        battle('TWO_VS_TWO', ['em_1', 'em_2']),
        battle('ONE_VS_ONE', ['em_1']),
        battle('ONE_VS_ONE', ['em_1']),
        battle('ONE_VS_ONE', ['em_9']),
        battle('TWO_VS_TWO', ['em_8', 'em_9']),
      ],
      'em_1',
    )
    expect(records.overall).toEqual({ wins: 3, losses: 2, total: 5, winRate: 60 })
    expect(records.formats).toEqual([
      { type: 'ONE_VS_ONE', label: '1v1', wins: 2, losses: 1, total: 3, winRate: 67 },
      { type: 'TWO_VS_TWO', label: '2v2', wins: 1, losses: 1, total: 2, winRate: 50 },
    ])
  })

  it('counts a Royal Rumble won by someone else as a loss', () => {
    const records = emceeFormatRecords([battle('ROYAL_RUMBLE', ['em_2'])], 'em_1')
    expect(records.formats).toEqual([
      { type: 'ROYAL_RUMBLE', label: 'Royal Rumble', wins: 0, losses: 1, total: 1, winRate: 0 },
    ])
  })

  it('leaves out promo battles and battles with no recorded winner', () => {
    const records = emceeFormatRecords(
      [battle('ONE_VS_ONE', ['em_1'], { promo: true }), battle('THREE_VS_THREE', [])],
      'em_1',
    )
    expect(records.overall).toEqual({ wins: 0, losses: 0, total: 0, winRate: 0 })
    expect(records.formats).toEqual([])
  })

  it('limits every record to one league', () => {
    const battles = [
      battle('ONE_VS_ONE', ['em_1']),
      battle('ONE_VS_ONE', ['em_2'], { league: sunugan }),
      battle('FIVE_VS_FIVE', ['em_2'], { league: sunugan }),
    ]
    const records = emceeFormatRecords(battles, 'em_1', 'lg_sunugan')
    expect(records.overall).toEqual({ wins: 0, losses: 2, total: 2, winRate: 0 })
    expect(records.formats.map((format) => format.label)).toEqual(['1v1', '5v5'])
  })

  it('groups battles without a league under the unknown league', () => {
    const records = emceeFormatRecords(
      [battle('ONE_VS_ONE', ['em_1'], { league: null })],
      'em_1',
      'unknown',
    )
    expect(records.overall.wins).toBe(1)
  })
})

describe('emceeBattleFormats', () => {
  it('lists each format the emcee battled in once, in format order', () => {
    expect(
      emceeBattleFormats([
        { type: 'ROYAL_RUMBLE' },
        { type: 'TWO_VS_TWO' },
        { type: 'ONE_VS_ONE' },
        { type: 'TWO_VS_TWO' },
      ]),
    ).toEqual([
      { type: 'ONE_VS_ONE', label: '1v1' },
      { type: 'TWO_VS_TWO', label: '2v2' },
      { type: 'ROYAL_RUMBLE', label: 'Royal Rumble' },
    ])
  })

  it('treats a battle without a type as 1v1', () => {
    expect(emceeBattleFormats([{ type: '' }, { type: 'ONE_VS_ONE' }])).toEqual([
      { type: 'ONE_VS_ONE', label: '1v1' },
    ])
  })

  it('returns nothing for no battles', () => {
    expect(emceeBattleFormats([])).toEqual([])
  })
})
