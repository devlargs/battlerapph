import { describe, expect, it } from 'vitest'
import { splitMatchup } from './matchup'

describe('splitMatchup', () => {
  it('splits a one-on-one name into its two sides', () => {
    expect(splitMatchup('Tipsy D vs Flict-G')).toEqual(['Tipsy D', 'Flict-G'])
  })

  it('keeps teams together', () => {
    expect(splitMatchup('Frooz/Elbiz VS. Rapido/Icaruz')).toEqual(['Frooz/Elbiz', 'Rapido/Icaruz'])
  })

  it('returns null when the name is not a two-sided matchup', () => {
    expect(splitMatchup('Isabuhay Finals')).toBeNull()
    expect(splitMatchup('A vs B vs C')).toBeNull()
  })
})
