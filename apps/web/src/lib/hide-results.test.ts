import { describe, expect, it } from 'vitest'
import { parseBrowserHideResults, shouldCarryIntoAccount } from './hide-results'

describe('shouldCarryIntoAccount', () => {
  it('turns the account on when a signed-out choice is on and the account is off', () => {
    expect(shouldCarryIntoAccount({ value: true, accountId: null }, false)).toBe(true)
  })

  it('never turns the account off', () => {
    expect(shouldCarryIntoAccount({ value: false, accountId: null }, true)).toBe(false)
  })

  it('leaves an account that is already on alone', () => {
    expect(shouldCarryIntoAccount({ value: true, accountId: null }, true)).toBe(false)
  })

  it('ignores a value copied from an account earlier', () => {
    expect(shouldCarryIntoAccount({ value: true, accountId: 'user-1' }, false)).toBe(false)
  })
})

describe('parseBrowserHideResults', () => {
  it('reads only the exact true value', () => {
    expect(parseBrowserHideResults('true', null)).toEqual({ value: true, accountId: null })
    expect(parseBrowserHideResults('1', '')).toEqual({ value: false, accountId: null })
    expect(parseBrowserHideResults(null, 'user-1')).toEqual({ value: false, accountId: 'user-1' })
  })
})
