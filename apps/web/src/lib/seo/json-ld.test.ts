import { describe, expect, it } from 'vitest'
import type { BattleSeo } from './battle-seo'
import { isoDuration, videoObjectJsonLd, videoUploadDate } from './json-ld'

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
  eventName: 'Ahon 1',
  youtubeId: 'abcdefghijk',
  lineCount: 0,
  rounds: [],
}

const event = '2011-05-24T16:00:00.000Z'
const published = '2011-06-02T10:30:00.000Z'
const added = '2026-12-02T00:00:00.000Z'

describe('videoUploadDate', () => {
  it('uses the YouTube publish time over the event date', () => {
    expect(videoUploadDate({ youtubePublishedAt: published, eventDate: event, createdAt: added })).toBe(published)
  })

  it('falls back to the event date when the publish time is unknown', () => {
    expect(videoUploadDate({ eventDate: event, createdAt: added })).toBe(event)
  })

  it('falls back to when the battle was added when there is no event date', () => {
    expect(videoUploadDate({ createdAt: added })).toBe(added)
  })

  it('skips unparseable dates', () => {
    expect(videoUploadDate({ youtubePublishedAt: 'nope', eventDate: event })).toBe(event)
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
      { ...base, eventDate: event, youtubePublishedAt: published, youtubeDurationSeconds: 725, createdAt: added },
      'https://battlerap.ph',
    )
    expect(video?.uploadDate).toBe(published)
    expect(video?.duration).toBe('PT12M5S')
  })

  it('names the site organisation as publisher by its id', () => {
    expect(videoObjectJsonLd(base, 'https://battlerap.ph')?.publisher['@id']).toBe('https://battlerap.ph/#organization')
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
