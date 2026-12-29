import { describe, expect, it } from 'vitest'
import { lyricsTitle } from './lyrics-title'

describe('lyricsTitle', () => {
  it('names both emcees of a one-on-one', () => {
    expect(lyricsTitle('Isabuhay Finals', ['Poison13', 'Keelan'])).toBe('Poison13 vs Keelan lyrics & verses')
  })

  it('uses the battle name for any other lineup', () => {
    expect(lyricsTitle('LA vs Bulacan', ['A', 'B', 'C', 'D'])).toBe('LA vs Bulacan lyrics & verses')
  })
})
