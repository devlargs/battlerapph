import { describe, expect, it } from 'vitest'

import { PRIVACY_POLICY, TERMS } from '#/constants/legal'
import { ABOUT_LAST_UPDATED, CONTACT_LAST_UPDATED } from '#/constants/text-pages'
import {
  buildSitemapIndexXml,
  buildSitemapXml,
  escapeXml,
  latestOf,
  parseSitemapFile,
  sitemapFileName,
  staticPageEntries,
  toLastmod,
} from '#/lib/seo/sitemap'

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
        { path: '/battles/a-vs-b', lastmod: '2026-06-11T00:00:00.000Z' },
        { path: '/emcees/c' },
      ],
      'https://battlerapph.com',
    )

    expect(xml).toContain('<loc>https://battlerapph.com/battles/a-vs-b</loc>')
    expect(xml).toContain('<lastmod>2026-06-11</lastmod>')
    expect(xml).toContain('<loc>https://battlerapph.com/emcees/c</loc>')
    expect(xml).not.toContain('<changefreq>')
    expect(xml).not.toContain('<priority>')
    expect(xml.match(/<url>/g)).toHaveLength(2)
  })

  it('escapes ampersands in paths', () => {
    const xml = buildSitemapXml([{ path: '/battles/a&b' }], 'https://x.test')
    expect(xml).toContain('<loc>https://x.test/battles/a&amp;b</loc>')
  })
})

describe('latestOf', () => {
  it('picks the latest valid date and skips gaps', () => {
    expect(latestOf(['2026-01-02T00:00:00Z', null, 'bad', '2026-03-01T00:00:00Z', undefined])).toBe(
      '2026-03-01T00:00:00Z',
    )
    expect(latestOf([])).toBeUndefined()
  })
})

describe('sitemap file names', () => {
  it('names the first slice without a number and later ones with it', () => {
    expect(sitemapFileName({ kind: 'pages' })).toBe('pages.xml')
    expect(sitemapFileName({ kind: 'battles', page: 1 })).toBe('battles.xml')
    expect(sitemapFileName({ kind: 'battles', page: 2 })).toBe('battles-2.xml')
  })

  it('parses names back and rejects anything else', () => {
    expect(parseSitemapFile('pages.xml')).toEqual({ kind: 'pages' })
    expect(parseSitemapFile('battles.xml')).toEqual({ kind: 'battles', page: 1 })
    expect(parseSitemapFile('locations-12.xml')).toEqual({ kind: 'locations', page: 12 })
    expect(parseSitemapFile('tournaments.xml')).toEqual({ kind: 'tournaments', page: 1 })
    for (const name of ['battles-1.xml', 'battles-0.xml', 'battles-02.xml', 'users.xml', 'battles', 'pages-2.xml', 'battles.xml.gz']) {
      expect(parseSitemapFile(name)).toBeNull()
    }
  })
})

const slices = {
  battles: ['2026-05-01T10:00:00Z', '2026-06-02T10:00:00Z'],
  emcees: ['2026-04-01T10:00:00Z'],
  events: ['2026-03-01T10:00:00Z'],
  locations: [],
  tournaments: ['2026-02-01T10:00:00Z'],
  leagues: ['2026-01-01T10:00:00Z'],
}

describe('buildSitemapIndexXml', () => {
  it('lists the pages sitemap and one sitemap per slice with its date', () => {
    const xml = buildSitemapIndexXml(slices, 'https://battlerapph.com')

    expect(xml).toContain('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(xml).not.toContain('<urlset')
    expect(xml.match(/<sitemap>/g)).toHaveLength(7)
    expect(xml).toContain(
      '<loc>https://battlerapph.com/sitemaps/pages.xml</loc>\n    <lastmod>2026-12-29</lastmod>',
    )
    expect(xml).toContain(
      '<loc>https://battlerapph.com/sitemaps/battles.xml</loc>\n    <lastmod>2026-05-01</lastmod>',
    )
    expect(xml).toContain(
      '<loc>https://battlerapph.com/sitemaps/battles-2.xml</loc>\n    <lastmod>2026-06-02</lastmod>',
    )
    expect(xml).toContain('<loc>https://battlerapph.com/sitemaps/emcees.xml</loc>')
    expect(xml).toContain('<loc>https://battlerapph.com/sitemaps/events.xml</loc>')
    expect(xml).toContain(
      '<loc>https://battlerapph.com/sitemaps/tournaments.xml</loc>\n    <lastmod>2026-02-01</lastmod>',
    )
    expect(xml).toContain(
      '<loc>https://battlerapph.com/sitemaps/leagues.xml</loc>\n    <lastmod>2026-01-01</lastmod>',
    )
    expect(xml).not.toContain('locations')
  })
})

describe('staticPageEntries', () => {
  it('dates every list page from its latest item and the home page from all content', () => {
    expect(staticPageEntries(slices, [
      { year: 2019, battles: 113, updatedAt: '2026-04-02T10:00:00Z' },
    ], [
      { letter: 'a', emcees: 23, updatedAt: '2026-03-15T10:00:00Z' },
    ], [
      { year: 2019, events: 14, updatedAt: '2026-02-20T10:00:00Z' },
    ])).toEqual([
      { path: '/', lastmod: '2026-06-02T10:00:00Z' },
      { path: '/battles', lastmod: '2026-06-02T10:00:00Z' },
      { path: '/battles?sort=recent', lastmod: '2026-06-02T10:00:00Z' },
      { path: '/battles?year=2019', lastmod: '2026-04-02T10:00:00Z' },
      { path: '/emcees', lastmod: '2026-04-01T10:00:00Z' },
      { path: '/emcees?letter=a', lastmod: '2026-03-15T10:00:00Z' },
      { path: '/events', lastmod: '2026-03-01T10:00:00Z' },
      { path: '/events?year=2019', lastmod: '2026-02-20T10:00:00Z' },
      { path: '/locations', lastmod: undefined },
      { path: '/tournaments', lastmod: '2026-02-01T10:00:00Z' },
      { path: '/leagues', lastmod: '2026-01-01T10:00:00Z' },
      { path: '/about', lastmod: ABOUT_LAST_UPDATED },
      { path: '/contact', lastmod: CONTACT_LAST_UPDATED },
      { path: '/privacy', lastmod: PRIVACY_POLICY.lastUpdated },
      { path: '/terms', lastmod: TERMS.lastUpdated },
    ])
  })
})
