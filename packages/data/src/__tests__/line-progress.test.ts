import { describe, expect, it } from 'vitest'
import { getLineProgress } from '../lyrics/lyrics'

const lines = [{ timestamp: 10 }, { timestamp: 14 }, { timestamp: 40 }]

describe('getLineProgress', () => {
  it('measures how far the playhead is between a line and the next one', () => {
    expect(getLineProgress(lines, 0, 12)).toBe(0.5)
  })

  it('stays between 0 and 1', () => {
    expect(getLineProgress(lines, 0, 8)).toBe(0)
    expect(getLineProgress(lines, 0, 20)).toBe(1)
  })

  it('caps a long gap so a line before a pause still fills in time', () => {
    expect(getLineProgress(lines, 1, 19)).toBe(0.5)
  })

  it('uses the cap for the last line and returns 0 for a missing line', () => {
    expect(getLineProgress(lines, 2, 45)).toBe(0.5)
    expect(getLineProgress(lines, 9, 45)).toBe(0)
  })

  it('treats lines sharing a timestamp as already finished', () => {
    expect(getLineProgress([{ timestamp: 5 }, { timestamp: 5 }], 0, 5)).toBe(1)
  })
})
