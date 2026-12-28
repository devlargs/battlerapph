import { describe, expect, it } from 'vitest'
import { getActiveLineIndex, getEffectiveActiveIndex } from '../index'

const lines = [
  { id: 0, timestamp: 273, speaker: 'Poison13', text: 'one' },
  { id: 1, timestamp: 278, speaker: 'Poison13', text: 'two' },
]

describe('active line', () => {
  it('has no active line before the first one starts', () => {
    expect(getActiveLineIndex(lines, 1)).toBeNull()
    expect(getActiveLineIndex(lines, 272.9)).toBeNull()
    expect(getActiveLineIndex([], 10)).toBeNull()
  })

  it('keeps a line active from its time until the next one', () => {
    expect(getActiveLineIndex(lines, 273)).toBe(0)
    expect(getActiveLineIndex(lines, 277.9)).toBe(0)
    expect(getActiveLineIndex(lines, 278)).toBe(1)
    expect(getActiveLineIndex(lines, 9999)).toBe(1)
  })

  it('stays empty under any emcee filter', () => {
    expect(getEffectiveActiveIndex(lines, null, 'all', new Map())).toBeNull()
    expect(getEffectiveActiveIndex(lines, null, 0, new Map())).toBeNull()
  })
})
