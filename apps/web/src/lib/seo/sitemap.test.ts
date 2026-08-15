import { describe, expect, it } from 'vitest'

import { buildSitemapXml, escapeXml, toLastmod } from '#/lib/seo/sitemap'

describe('escapeXml', () => {
  it('escapes the five XML entities', () => {
    expect(escapeXml(`a&b<c>d"e'f`)).toBe(
      'a&amp;b&lt;c&gt;d&quot;e&apos;f',
    )
  })
})

describe('toLastmod', () => {
  it('reduces an ISO timestamp to a date', () => {
    expect(toLastmod('2026-06-11T18:38:34.572Z')).toBe('2026-06-11')
  })

  it('returns undefined for missing or invalid input', () => {
    expect(toLastmod(undefined)).toBeUndefined()
    expect(toLastmod('not-a-date')).toBeUndefined()
  })
})

describe('buildSitemapXml', () => {
  it('emits one url block per entry with the base url prefixed', () => {
    const xml = buildSitemapXml(
      [
        { path: '/battles/a-vs-b', lastmod: '2026-06-11T00:00:00.000Z', priority: 0.8 },
        { path: '/emcees/c', changefreq: 'weekly' },
      ],
      'https://battlerapph.com',
    )

    expect(xml).toContain('<loc>https://battlerapph.com/battles/a-vs-b</loc>')
    expect(xml).toContain('<lastmod>2026-06-11</lastmod>')
    expect(xml).toContain('<priority>0.8</priority>')
    expect(xml).toContain('<loc>https://battlerapph.com/emcees/c</loc>')
    expect(xml).toContain('<changefreq>weekly</changefreq>')
    expect(xml.match(/<url>/g)).toHaveLength(2)
  })

  it('escapes ampersands in paths', () => {
    const xml = buildSitemapXml([{ path: '/battles/a&b' }], 'https://x.test')
    expect(xml).toContain('<loc>https://x.test/battles/a&amp;b</loc>')
  })
})
