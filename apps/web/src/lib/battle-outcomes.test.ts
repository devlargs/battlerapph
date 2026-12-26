import { describe, expect, it } from 'vitest'
import { groupOutcomes } from './battle-outcomes'

const ids = (...values: string[]) => values.map((_id) => ({ _id }))
const sides = (...values: string[][]) => values.map((side) => ({ emcees: ids(...side) }))

describe('groupOutcomes', () => {
  it('marks the winner and the loser of a one-on-one', () => {
    expect(groupOutcomes(sides(['a'], ['b']), ids('b'))).toEqual(['lost', 'won'])
  })

  it('marks a whole team as the winner', () => {
    expect(groupOutcomes(sides(['a', 'c'], ['b', 'd']), ids('c', 'a'))).toEqual(['won', 'lost'])
  })

  it('marks one winner among many emcees', () => {
    expect(groupOutcomes(sides(['a'], ['b'], ['c']), ids('b'))).toEqual(['lost', 'won', 'lost'])
  })

  it('marks nobody without a recorded winner', () => {
    expect(groupOutcomes(sides(['a'], ['b']), [])).toEqual([null, null])
    expect(groupOutcomes(sides(['a'], ['b']), null)).toEqual([null, null])
  })

  it('marks nobody when the winners do not single out a side', () => {
    expect(groupOutcomes(sides(['a'], ['b']), ids('a', 'b'))).toEqual([null, null])
    expect(groupOutcomes(sides(['a', 'c'], ['b', 'd']), ids('a'))).toEqual([null, null])
  })
})
