import { describe, expect, it } from 'vitest'
import manifest from '../../public/manifest.json'
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from './site'

describe('site title and description', () => {
  it('fit in a search result', () => {
    expect(DEFAULT_TITLE.length).toBeLessThan(60)
    expect(DEFAULT_DESCRIPTION.length).toBeLessThanOrEqual(160)
  })

  it('repeats no word in the title', () => {
    const words = DEFAULT_TITLE.toLowerCase().match(/[a-z]+/g) ?? []
    expect(new Set(words).size).toBe(words.length)
  })

  it('keeps the names people search for', () => {
    expect(DEFAULT_TITLE).toContain('Battle Rap PH (Philippines)')
    expect(DEFAULT_TITLE).toContain('FlipTop')
    expect(DEFAULT_DESCRIPTION).toContain('Battle Rap Philippines')
  })

  it('match the manifest', () => {
    expect(manifest.name).toBe(DEFAULT_TITLE)
    expect(manifest.description).toBe(DEFAULT_DESCRIPTION)
  })
})
