import { describe, expect, it } from 'vitest'

import { resolveVoiceOutcomes } from '../index'

describe('resolveVoiceOutcomes', () => {
  it('marks the winning side, wherever it is listed', () => {
    expect(
      resolveVoiceOutcomes(['Loonie/Abra', 'Shehyee/Smugglaz'], ['Shehyee', 'Smugglaz']),
    ).toEqual(['lost', 'won'])
  })

  it('marks partners credited one by one', () => {
    expect(
      resolveVoiceOutcomes(['Abra', 'Loonie', 'Shehyee', 'Smugglaz'], ['Smugglaz', 'Shehyee']),
    ).toEqual(['lost', 'lost', 'won', 'won'])
  })

  it('marks one winner of a three-way battle', () => {
    expect(resolveVoiceOutcomes(['A', 'B', 'C'], ['B'])).toEqual(['lost', 'won', 'lost'])
  })

  it('gives no result when no side is singled out', () => {
    expect(resolveVoiceOutcomes(['A', 'B'], [])).toEqual([null, null])
    expect(resolveVoiceOutcomes(['A', 'B'], ['A', 'B'])).toEqual([null, null])
    expect(resolveVoiceOutcomes(['A', 'B'], ['C'])).toEqual([null, null])
  })
})
