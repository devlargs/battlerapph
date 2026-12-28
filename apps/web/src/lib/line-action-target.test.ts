import { describe, expect, it } from 'vitest'

import {
  lineDistanceStep,
  MAX_LINE_DISTANCE,
  pickLineActionTarget,
} from '#/lib/line-action-target'

const none = { focused: null, hovered: null, open: null, current: null }

describe('pickLineActionTarget', () => {
  it('returns null when no line is in reach', () => {
    expect(pickLineActionTarget(none)).toBeNull()
  })

  it('prefers keyboard focus over everything else', () => {
    expect(
      pickLineActionTarget({ focused: 'a', hovered: 'b', open: 'c', current: 'd' }),
    ).toBe('a')
  })

  it('falls back to the hovered line, then the open one, then the current one', () => {
    expect(pickLineActionTarget({ ...none, hovered: 'b', open: 'c', current: 'd' })).toBe('b')
    expect(pickLineActionTarget({ ...none, open: 'c', current: 'd' })).toBe('c')
    expect(pickLineActionTarget({ ...none, current: 'd' })).toBe('d')
  })
})

describe('lineDistanceStep', () => {
  it('is zero on the playing line', () => {
    expect(lineDistanceStep(4, 4)).toBe(0)
  })

  it('counts lines either side of the playing line', () => {
    expect(lineDistanceStep(2, 4)).toBe(2)
    expect(lineDistanceStep(7, 4)).toBe(3)
  })

  it('caps far lines', () => {
    expect(lineDistanceStep(40, 4)).toBe(MAX_LINE_DISTANCE)
  })

  it('counts from the top when nothing is playing, with no line at zero', () => {
    expect(lineDistanceStep(0, null)).toBe(1)
    expect(lineDistanceStep(1, null)).toBe(2)
    expect(lineDistanceStep(40, null)).toBe(MAX_LINE_DISTANCE)
  })
})
