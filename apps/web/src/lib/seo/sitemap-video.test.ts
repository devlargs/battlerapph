import { describe, expect, it } from 'vitest'

import { buildSitemapXml } from '#/lib/seo/sitemap'
import { sitemapVideo } from '#/lib/seo/sitemap-video'

const battle = {
  youtubeId: 'abcdefghijk',
  name: 'Loonie vs Tipsy D & Co',
  hdThumbnail: true,
  publishedAt: '2024-05-20T10:00:00+00:00',
  durationSeconds: 725,
  eventName: 'Ahon 7',
  eventDate: '2016-12-16T16:00:00Z',
  createdAt: '2026-01-01T00:00:00Z',
}

describe('sitemapVideo', () => {
  it('describes a battle video without naming a winner', () => {
    expect(sitemapVideo(battle)).toEqual({
      title: 'Loonie vs Tipsy D & Co',
      description: 'Watch Loonie vs Tipsy D & Co at Ahon 7, 2016, with the full lyrics and transcript.',
      thumbnailUrl: 'https://img.youtube.com/vi/abcdefghijk/maxresdefault.jpg',
      playerUrl: 'https://www.youtube.com/embed/abcdefghijk',
      publicationDate: '2024-05-20T10:00:00.000Z',
      durationSeconds: 725,
    })
  })

  it('falls back to the event date, then to the date the battle was added', () => {
    expect(sitemapVideo({ ...battle, publishedAt: null })?.publicationDate).toBe('2016-12-16T16:00:00.000Z')
    expect(sitemapVideo({ ...battle, publishedAt: null, eventDate: null })?.publicationDate).toBe(
      '2026-01-01T00:00:00.000Z',
    )
  })

  it('leaves out a duration that is unknown or that Google refuses', () => {
    for (const durationSeconds of [null, 0, 28801]) {
      expect(sitemapVideo({ ...battle, durationSeconds })?.durationSeconds).toBeUndefined()
    }
  })

  it('uses the standard thumbnail when no large one is known', () => {
    expect(sitemapVideo({ ...battle, hdThumbnail: false })?.thumbnailUrl).toBe(
      'https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg',
    )
  })
})

describe('buildSitemapXml with videos', () => {
  it('writes the escaped video entry and declares its namespace', () => {
    const xml = buildSitemapXml(
      [{ path: '/battles/a', video: sitemapVideo(battle) }, { path: '/battles/b' }],
      'https://x.test',
    )
    expect(xml).toContain('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"')
    expect(xml.match(/<video:video>/g)).toHaveLength(1)
    expect(xml).toContain('<video:title>Loonie vs Tipsy D &amp; Co</video:title>')
    expect(xml).toContain('<video:duration>725</video:duration>')
  })

  it('stays a plain sitemap without videos', () => {
    expect(buildSitemapXml([{ path: '/emcees/a' }], 'https://x.test')).not.toContain('video')
  })
})
