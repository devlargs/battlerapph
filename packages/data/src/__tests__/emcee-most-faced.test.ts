import { describe, expect, it } from 'vitest'
import { emceeMostFaced } from '../index'

const em = (id: string) => ({ _id: id, alias: id })
const battle = (type: string, date: string, ids: string[], winners: string[] = []) => ({
  type,
  emcees: ids.map(em),
  winners: winners.map(em),
  event: { _id: 'e', name: 'E', date },
})
const faced = (battles: ReturnType<typeof battle>[], limit?: number) =>
  emceeMostFaced(battles, 'a', limit).map((entry) => [entry.emcee._id, entry.battles])

describe('emceeMostFaced', () => {
  it('puts the emcee faced most often first', () => {
    const battles = [
      battle('ONE_VS_ONE', '2020-01-01', ['a', 'b']),
      battle('ONE_VS_ONE', '2012-01-01', ['c', 'a']),
      battle('ONE_VS_ONE', '2013-01-01', ['a', 'c']),
    ]
    expect(faced(battles)).toEqual([['c', 2], ['b', 1]])
  })

  it('puts a one-on-one before a later Royal Rumble', () => {
    const battles = [
      battle('ROYAL_RUMBLE', '2022-01-01', ['a', 'x', 'y', 'z']),
      battle('ONE_VS_ONE', '2015-01-01', ['a', 'b']),
    ]
    expect(faced(battles, 2)).toEqual([['b', 1], ['x', 1]])
  })

  it('counts the other side of a team battle, never the partner', () => {
    expect(faced([battle('TWO_VS_TWO', '2020-01-01', ['a', 'p', 'b', 'c'], ['a', 'p'])])).toEqual([['b', 1], ['c', 1]])
  })

  it('leaves out a team battle with no result', () => {
    expect(faced([battle('TWO_VS_TWO', '2020-01-01', ['a', 'p', 'b', 'c'])])).toEqual([])
  })
})
