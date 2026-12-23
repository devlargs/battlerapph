import { describe, expect, it } from 'vitest'
import { emceeBattleOutcome } from '../index'

const winner = (id: string) => ({ _id: id, alias: id })

describe('emceeBattleOutcome', () => {
  it('is won when the emcee is a recorded winner', () => {
    expect(emceeBattleOutcome({ winners: [winner('em_1')] }, 'em_1')).toBe('won')
  })

  it('is lost when someone else is the recorded winner', () => {
    expect(emceeBattleOutcome({ winners: [winner('em_2')] }, 'em_1')).toBe('lost')
  })

  it('is null when no winner is recorded', () => {
    expect(emceeBattleOutcome({ winners: [] }, 'em_1')).toBeNull()
    expect(emceeBattleOutcome({ winners: null }, 'em_1')).toBeNull()
    expect(emceeBattleOutcome({}, 'em_1')).toBeNull()
  })
})
