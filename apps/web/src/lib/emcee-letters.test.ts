import { describe, expect, it } from 'vitest'
import { emceeRecordText } from './emcee-letters'

describe('emceeRecordText', () => {
  it('writes the record in words', () => {
    expect(emceeRecordText(12, 5)).toBe('12 wins, 5 losses')
    expect(emceeRecordText(1, 1)).toBe('1 win, 1 loss')
    expect(emceeRecordText(0, 0)).toBeNull()
  })
})
