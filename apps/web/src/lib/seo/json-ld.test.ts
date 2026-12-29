import { describe, expect, it } from 'vitest'
import type { BattleSeo } from './battle-seo'
import {
  aboutPageJsonLd,
  battleJsonLdScripts,
  isoDuration,
  lyricsPageJsonLd,
  siteJsonLd,
  textPageScripts,
  videoObjectJsonLd,
  videoUploadDate,
} from './json-ld'

const base: BattleSeo = {
  slug: 'plazma-vs-hallucinate',
  title: 'Plazma vs Hallucinate',
  description: 'Plazma vs Hallucinate at Ahon 1, 2011.',
  canonicalPath: '/battles/plazma-vs-hallucinate',
  name: 'Plazma vs Hallucinate',
  emcees: ['Plazma', 'Hallucinate'],
  emceeLinks: [
    { name: 'Plazma', path: '/emcees/plazma' },
    { name: 'Hallucinate', path: '/emcees/hallucinate' },
  ],
  event: { name: 'Ahon 1', path: '/events/ahon-1' },
  league: { _id: 'leg_1', name: 'FlipTop', slug: 'fliptop' },
  thumbnailUrls: ['https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg'],
  youtubeId: 'abcdefghijk',
  hasTranscript: false,
  clips: [],
}

const event = '2011-05-24T16:00:00.000Z'
const published = '2011-06-02T10:30:00.000Z'
const added = '2026-12-02T00:00:00.000Z'

describe('videoUploadDate', () => {
  it('uses the YouTube publish time over the event date', () => {
    expect(videoUploadDate({ youtubePublishedAt: published, event: { ...base.event!, date: event }, createdAt: added })).toBe(published)
  })

  it('falls back to the event date when the publish time is unknown', () => {
    expect(videoUploadDate({ event: { ...base.event!, date: event }, createdAt: added })).toBe(event)
  })

  it('falls back to when the battle was added when there is no event date', () => {
    expect(videoUploadDate({ createdAt: added })).toBe(added)
  })

  it('skips unparseable dates', () => {
    expect(videoUploadDate({ youtubePublishedAt: 'nope', event: { ...base.event!, date: event } })).toBe(event)
  })
})

describe('isoDuration', () => {
  it.each([
    [725, 'PT12M5S'],
    [3723, 'PT1H2M3S'],
    [3600, 'PT1H'],
    [45, 'PT45S'],
  ])('formats %i seconds as %s', (seconds, iso) => {
    expect(isoDuration(seconds)).toBe(iso)
  })

  it('is undefined when unknown or zero', () => {
    expect(isoDuration(undefined)).toBeUndefined()
    expect(isoDuration(0)).toBeUndefined()
  })
})

describe('videoObjectJsonLd', () => {
  const required = ['name', 'description', 'thumbnailUrl', 'uploadDate']

  it('carries every required property even without a publish time or event date', () => {
    const video = videoObjectJsonLd({ ...base, createdAt: added }, 'https://battlerap.ph')
    for (const key of required) expect(video).toHaveProperty(key)
    expect(video?.uploadDate).toBe(added)
    expect(video).not.toHaveProperty('duration')
  })

  it('uses the publish time and duration when known', () => {
    const video = videoObjectJsonLd(
      { ...base, event: { ...base.event!, date: event }, youtubePublishedAt: published, youtubeDurationSeconds: 725, createdAt: added },
      'https://battlerap.ph',
    )
    expect(video?.uploadDate).toBe(published)
    expect(video?.duration).toBe('PT12M5S')
  })

  it('credits the league, not this site, and nobody when the league is unknown', () => {
    const fliptop = { '@type': 'Organization', name: 'FlipTop', url: 'https://battlerap.ph/leagues/fliptop' }
    expect(videoObjectJsonLd(base, 'https://battlerap.ph')).toMatchObject({ publisher: fliptop, creator: fliptop })
    const unknown = videoObjectJsonLd({ ...base, league: undefined }, 'https://battlerap.ph')
    expect(unknown).not.toHaveProperty('publisher')
    expect(unknown).not.toHaveProperty('creator')
  })

  it('says where the video was recorded', () => {
    const video = videoObjectJsonLd(
      {
        ...base,
        event: { name: 'Ahon 1', path: '/events/ahon-1', date: event },
        venue: { name: 'San Juan Gym', address: '1 Pinaglabanan', province: 'Metro Manila', region: 'NCR' },
      },
      'https://battlerap.ph',
    )
    expect(video?.recordedAt).toMatchObject({
      name: 'Ahon 1',
      url: 'https://battlerap.ph/events/ahon-1',
      startDate: '2011-05-25',
      location: { name: 'San Juan Gym', address: { streetAddress: '1 Pinaglabanan', addressLocality: 'Metro Manila' } },
    })
  })

  it('names clips after the battle and links every second of the video', () => {
    const video = videoObjectJsonLd(
      { ...base, clips: [{ label: 'Round 1', startSeconds: 12 }, { label: 'Round 2', startSeconds: 90 }] },
      'https://battlerap.ph',
    )
    expect(video?.hasPart).toEqual([
      { '@type': 'Clip', name: 'Round 1: Plazma vs Hallucinate', startOffset: 12, url: 'https://battlerap.ph/battles/plazma-vs-hallucinate?t=12' },
      { '@type': 'Clip', name: 'Round 2: Plazma vs Hallucinate', startOffset: 90, url: 'https://battlerap.ph/battles/plazma-vs-hallucinate?t=90' },
    ])
    expect(video?.potentialAction.target).toBe('https://battlerap.ph/battles/plazma-vs-hallucinate?t={seek_to_second_number}')
  })

  it('states the language, the view count and links to each emcee', () => {
    const video = videoObjectJsonLd({ ...base, youtubeViews: 120000 }, 'https://battlerap.ph')
    expect(video?.inLanguage).toBe('fil')
    expect(video?.interactionStatistic).toEqual({
      '@type': 'InteractionCounter',
      interactionType: { '@type': 'WatchAction' },
      userInteractionCount: 120000,
    })
    expect(video?.actor).toEqual([
      { '@type': 'Person', name: 'Plazma', url: 'https://battlerap.ph/emcees/plazma' },
      { '@type': 'Person', name: 'Hallucinate', url: 'https://battlerap.ph/emcees/hallucinate' },
    ])
  })

  it('leaves out the view count when unknown', () => {
    expect(videoObjectJsonLd(base, 'https://battlerap.ph')).not.toHaveProperty('interactionStatistic')
  })

  it('is null without a video', () => {
    expect(videoObjectJsonLd({ ...base, youtubeId: undefined }, 'https://battlerap.ph')).toBeNull()
  })
})

describe('lyricsPageJsonLd', () => {
  it('names the lyrics of a battle with a transcript', () => {
    expect(lyricsPageJsonLd({ ...base, hasTranscript: true }, 'https://battlerap.ph')).toMatchObject({
      '@type': 'WebPage',
      url: 'https://battlerap.ph/battles/plazma-vs-hallucinate',
      name: 'Plazma vs Hallucinate lyrics & verses',
      about: [{ name: 'Plazma' }, { name: 'Hallucinate' }],
    })
  })

  it('claims no lyrics without a transcript', () => {
    expect(lyricsPageJsonLd(base, 'https://battlerap.ph')).toBeNull()
  })
})

describe('battleJsonLdScripts', () => {
  const crumbs = (seo: BattleSeo) =>
    JSON.parse(battleJsonLdScripts(seo, 'https://battlerap.ph')[0].children).itemListElement.map(
      (entry: { name: string }) => entry.name,
    )

  it('runs the breadcrumbs through the event, or the battles list without one', () => {
    expect(crumbs(base)).toEqual(['Home', 'Events', 'Ahon 1', 'Plazma vs Hallucinate'])
    expect(crumbs({ ...base, event: undefined })).toEqual(['Home', 'Battles', 'Plazma vs Hallucinate'])
  })
})

describe('text page data', () => {
  it('describes the organisation the home page names and points back at the about page', () => {
    const base = 'https://battlerapph.com'
    const organization = siteJsonLd(base)['@graph'][0]
    const page = aboutPageJsonLd(base)

    expect(page.url).toBe('https://battlerapph.com/about')
    expect(page.mainEntity).toEqual(organization)
    expect(organization).toMatchObject({
      '@id': 'https://battlerapph.com/#organization',
      mainEntityOfPage: 'https://battlerapph.com/about',
      contactPoint: { url: 'https://battlerapph.com/contact' },
    })
  })

  it('gives a text page the breadcrumbs Home and itself', () => {
    const [script] = textPageScripts({ name: 'Privacy policy', path: '/privacy' }, 'https://x.test')
    expect(JSON.parse(script.children).itemListElement).toMatchObject([
      { position: 1, name: 'Home', item: 'https://x.test' },
      { position: 2, name: 'Privacy policy', item: 'https://x.test/privacy' },
    ])
  })
})
