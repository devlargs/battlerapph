import { describe, expect, it } from 'vitest'
import { emceeBattleOpponents, formatOpponentAliases } from '../index'

const em = (id: string) => ({ _id: id, alias: id })
const ids = (list: { _id: string }[] | null) => list?.map((entry) => entry._id) ?? null

describe('emceeBattleOpponents', () => {
  it('is the other emcee in a one-on-one', () => {
    const battle = { type: 'ONE_VS_ONE', emcees: [em('a'), em('b')], winners: [] }
    expect(ids(emceeBattleOpponents(battle, 'a'))).toEqual(['b'])
  })

  it('is the non-winners when the emcee won a 2v2', () => {
    const battle = {
      type: 'TWO_VS_TWO',
      emcees: [em('kris'), em('partner'), em('pricetagg'), em('sinio')],
      winners: [em('partner'), em('sinio')],
    }
    expect(ids(emceeBattleOpponents(battle, 'sinio'))).toEqual(['kris', 'pricetagg'])
  })

  it('is the winners when the emcee lost a 2v2', () => {
    const battle = {
      type: 'TWO_VS_TWO',
      emcees: [em('mzhayt'), em('partner'), em('shernan'), em('sinio')],
      winners: [em('mzhayt'), em('shernan')],
    }
    expect(ids(emceeBattleOpponents(battle, 'sinio'))).toEqual(['mzhayt', 'shernan'])
  })

  it('is unknown for a team battle with no result', () => {
    const battle = { type: 'TWO_VS_TWO', emcees: [em('a'), em('b'), em('c'), em('d')], winners: [] }
    expect(emceeBattleOpponents(battle, 'a')).toBeNull()
  })

  it('is both other emcees in a 1v1v1, whatever the result', () => {
    const won = { type: 'ONE_VS_ONE_VS_ONE', emcees: [em('a'), em('b'), em('c')], winners: [em('a')] }
    const lost = { type: 'ONE_VS_ONE_VS_ONE', emcees: [em('a'), em('b'), em('c')], winners: [em('b')] }
    const open = { type: 'ONE_VS_ONE_VS_ONE', emcees: [em('a'), em('b'), em('c')], winners: [] }
    expect(ids(emceeBattleOpponents(won, 'a'))).toEqual(['b', 'c'])
    expect(ids(emceeBattleOpponents(lost, 'a'))).toEqual(['b', 'c'])
    expect(ids(emceeBattleOpponents(open, 'a'))).toEqual(['b', 'c'])
  })

  it('is everyone else in a Royal Rumble', () => {
    const battle = { type: 'ROYAL_RUMBLE', emcees: [em('a'), em('b'), em('c')], winners: [em('b')] }
    expect(ids(emceeBattleOpponents(battle, 'a'))).toEqual(['b', 'c'])
  })
})

describe('formatOpponentAliases', () => {
  it('joins aliases', () => {
    expect(formatOpponentAliases([em('A')])).toBe('A')
    expect(formatOpponentAliases([em('A'), em('B')])).toBe('A & B')
    expect(formatOpponentAliases([em('A'), em('B'), em('C')])).toBe('A, B & C')
  })
})
