import { describe, expect, it } from 'vitest'
import { matchupSuffix } from './battle-seo'

describe('matchupSuffix', () => {
  it('is empty when the name lists the emcees in the same order', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', ['Plazma', 'Hallucinate'])).toBe('')
  })

  it('is empty when the name lists the emcees in another order', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', ['Hallucinate', 'Plazma'])).toBe('')
  })

  it('ignores letter case and extra spaces', () => {
    expect(matchupSuffix('BLKD  VS apekz', ['Apekz', 'BLKD'])).toBe('')
  })

  it('adds the match-up when the name differs from the emcees', () => {
    expect(matchupSuffix('Title Match', ['Plazma', 'Hallucinate'])).toBe(
      ' (Plazma vs Hallucinate)',
    )
  })

  it('adds the match-up when the name names only some of the emcees', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', ['Plazma', 'Hallucinate', 'Shehyee'])).toBe(
      ' (Plazma vs Hallucinate vs Shehyee)',
    )
  })

  it('is empty when there are no emcees', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', [])).toBe('')
  })
})
