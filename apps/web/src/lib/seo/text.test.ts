import { describe, expect, it } from 'vitest'

import { collapseWhitespace, stripHtml, truncate } from '#/lib/seo/text'

describe('collapseWhitespace', () => {
  it('collapses runs of whitespace and trims', () => {
    expect(collapseWhitespace('  a \n\n b\tc  ')).toBe('a b c')
  })
})

describe('stripHtml', () => {
  it('removes tags and decodes common entities', () => {
    expect(stripHtml('<p>Rock &amp; roll</p><p>line two</p>')).toBe(
      'Rock & roll line two',
    )
  })
})

describe('truncate', () => {
  it('leaves short strings untouched', () => {
    expect(truncate('short', 40)).toBe('short')
  })

  it('cuts on a word boundary and appends an ellipsis', () => {
    const result = truncate('the quick brown fox jumps over the lazy dog', 20)
    expect(result.length).toBeLessThanOrEqual(20)
    expect(result.endsWith('…')).toBe(true)
    expect(result).not.toContain('jum…')
  })
})
