import { describe, expect, it } from 'vitest'
import { isIndexable } from './indexing'

describe('isIndexable', () => {
  it('stays off when the setting is missing or empty', () => {
    expect(isIndexable(undefined)).toBe(false)
    expect(isIndexable('')).toBe(false)
  })

  it('stays off for any value other than true', () => {
    expect(isIndexable('false')).toBe(false)
    expect(isIndexable('1')).toBe(false)
    expect(isIndexable('yes')).toBe(false)
  })

  it('turns on only for true', () => {
    expect(isIndexable('true')).toBe(true)
    expect(isIndexable(' TRUE ')).toBe(true)
  })
})
