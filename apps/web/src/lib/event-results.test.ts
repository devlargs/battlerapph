import { describe, expect, it } from 'vitest'
import { eventEmcees, hasRecordedResult, matchupLine, resultLine } from './event-results'

const emcee = (alias: string) => ({ _id: alias, alias })
const names = (line: ReturnType<typeof resultLine>) =>
  line.sides.map((side) => side.map((entry) => entry.alias).join(' & ')).join(` ${line.separator} `)

const batas = { type: 'ONE_VS_ONE', emcees: [emcee('Batas'), emcee('Mhot')], winners: [emcee('Mhot')] }

describe('resultLine', () => {
  it('names the winner first', () => {
    expect(names(resultLine(batas))).toBe('Mhot def. Batas')
  })

  it('groups a team battle by its result', () => {
    const emcees = ['Loonie', 'Shehyee', 'Abra', 'Smugglaz'].map(emcee)
    const battle = { type: 'TWO_VS_TWO', emcees, winners: [emcee('Loonie'), emcee('Abra')] }
    expect(names(resultLine(battle))).toBe('Loonie & Abra def. Shehyee & Smugglaz')
    expect(matchupLine(battle).separator).toBe(',')
  })

  it('falls back to the match-up without a usable result', () => {
    expect(names(resultLine({ ...batas, winners: [] }))).toBe('Batas vs Mhot')
    expect(hasRecordedResult({ ...batas, winners: batas.emcees })).toBe(false)
  })
})

describe('matchupLine', () => {
  it('keeps the recorded order so it never gives the winner away', () => {
    expect(names(matchupLine(batas))).toBe('Batas vs Mhot')
  })
})

describe('eventEmcees', () => {
  it('lists each emcee once', () => {
    expect(eventEmcees([batas, { emcees: [emcee('Mhot'), emcee('Sur Henyo')] }]).map((e) => e.alias)).toEqual([
      'Batas',
      'Mhot',
      'Sur Henyo',
    ])
  })
})
