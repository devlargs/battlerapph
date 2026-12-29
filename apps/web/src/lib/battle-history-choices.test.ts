import type { EmceeBattle } from '@battlerapph/data'
import { describe, expect, it } from 'vitest'

import { battleHistoryChoices } from './battle-history-choices'

const batas = { _id: 'emc_1', alias: 'Batas' }
const sinio = { _id: 'emc_2', alias: 'Sinio' }
const abra = { _id: 'emc_3', alias: 'Abra' }
const loonie = { _id: 'emc_4', alias: 'Loonie' }

const battle = (overrides: Partial<EmceeBattle> = {}, date = '2013-11-08T16:00:00.000Z') =>
  ({
    _id: 'btl_1',
    name: 'Batas vs Sinio',
    type: 'ONE_VS_ONE',
    promo: false,
    emcees: [batas, sinio],
    winners: [sinio],
    event: { _id: 'evt_1', name: 'Ahon 4', date, league: { _id: 'lg_1', name: 'FlipTop' } },
    ...overrides,
  }) as EmceeBattle

describe('battleHistoryChoices', () => {
  it('offers a missing battle first, then every battle newest first', () => {
    const older = battle({ emcees: [batas, abra], winners: [batas] }, '2012-07-06T16:00:00.000Z')
    expect(battleHistoryChoices([older, battle()], 'emc_1')).toEqual([
      { label: 'A missing battle', listed: '2 battles listed' },
      { label: 'vs Sinio · Ahon 4 · Nov 09, 2013', listed: 'vs Sinio · Lost · 1v1 · FlipTop · Ahon 4 · Nov 09, 2013' },
      { label: 'vs Abra · Ahon 4 · Jul 07, 2012', listed: 'vs Abra · Won · 1v1 · FlipTop · Ahon 4 · Jul 07, 2012' },
    ])
  })

  it('uses the battle name when the sides are not known', () => {
    const team = battle({ name: 'Dos Por Dos Finals', type: 'TWO_VS_TWO', emcees: [batas, sinio, abra, loonie], winners: [] })
    const choice = battleHistoryChoices([team], 'emc_1')[1]
    expect(choice.label).toBe('Dos Por Dos Finals · Ahon 4 · Nov 09, 2013')
    expect(choice.listed).toContain('Dos Por Dos Finals · No result recorded · 2v2')
  })

  it('numbers battles that would read the same', () => {
    const labels = battleHistoryChoices([battle(), battle({ _id: 'btl_2' })], 'emc_1').map((choice) => choice.label)
    expect(labels.slice(1)).toEqual(['vs Sinio · Ahon 4 · Nov 09, 2013', 'vs Sinio · Ahon 4 · Nov 09, 2013 (2)'])
  })

  it('shows a promo without a winner as a draw, and leaves out a date that is not recorded', () => {
    const promo = battle({ promo: true, winners: [] }, '')
    expect(battleHistoryChoices([promo], 'emc_1')[1]).toEqual({
      label: 'vs Sinio · Ahon 4',
      listed: 'vs Sinio · Draw · 1v1 · FlipTop · Ahon 4',
    })
  })

  it('does not tell the result while results are hidden', () => {
    const promo = battle({ promo: true, winners: [] })
    const listed = battleHistoryChoices([battle(), promo], 'emc_1', true).slice(1).map((choice) => choice.listed)
    expect(listed).toEqual([
      'vs Sinio · Result hidden · 1v1 · FlipTop · Ahon 4 · Nov 09, 2013',
      'vs Sinio · Result hidden · 1v1 · FlipTop · Ahon 4 · Nov 09, 2013',
    ])
  })

  it('still offers a missing battle for an empty history', () => {
    expect(battleHistoryChoices([], 'emc_1')).toEqual([
      { label: 'A missing battle', listed: 'No battles logged yet' },
    ])
  })
})
