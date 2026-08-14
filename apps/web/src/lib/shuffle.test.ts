import { describe, expect, it } from 'vitest'

import { randomPage, shuffle } from './shuffle'

describe('shuffle', () => {
  it('returns a new array and leaves the input untouched', () => {
    const input = [1, 2, 3, 4, 5]
    const out = shuffle(input)
    expect(out).not.toBe(input)
    expect(input).toEqual([1, 2, 3, 4, 5])
  })

  it('preserves every element exactly once', () => {
    const input = Array.from({ length: 50 }, (_, i) => i)
    expect(shuffle(input).sort((a, b) => a - b)).toEqual(input)
  })

  it('handles empty and single-element arrays', () => {
    expect(shuffle([])).toEqual([])
    expect(shuffle(['only'])).toEqual(['only'])
  })

  it('actually reorders across repeated runs', () => {
    const input = Array.from({ length: 30 }, (_, i) => i)
    const anyReordered = Array.from({ length: 20 }, () => shuffle(input)).some(
      (out) => out.some((value, index) => value !== input[index]),
    )
    expect(anyReordered).toBe(true)
  })
})

describe('randomPage', () => {
  it('stays within 1..pageCount', () => {
    for (let i = 0; i < 200; i++) {
      const page = randomPage(440, 24) // 19 pages
      expect(page).toBeGreaterThanOrEqual(1)
      expect(page).toBeLessThanOrEqual(19)
    }
  })

  it('returns 1 when the total is unknown or fits on one page', () => {
    expect(randomPage(0, 24)).toBe(1)
    expect(randomPage(24, 24)).toBe(1)
    expect(randomPage(10, 24)).toBe(1)
    expect(randomPage(Number.NaN, 24)).toBe(1)
  })

  it('guards against a zero page size', () => {
    expect(randomPage(100, 0)).toBe(1)
  })

  it('reaches more than one page over many runs', () => {
    const seen = new Set(
      Array.from({ length: 300 }, () => randomPage(440, 24)),
    )
    expect(seen.size).toBeGreaterThan(1)
  })
})
