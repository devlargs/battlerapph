import { describe, expect, it } from 'vitest'
import { eventIntro, eventShareImage } from './event-seo'
import { imageSizeFromUrl } from './image-size'

const url = (size: string) => `https://cdn.example.com/event/poster-1${size}.webp`

describe('imageSizeFromUrl', () => {
  it('reads the size from the file name or the query', () => {
    expect(imageSizeFromUrl(url('--w=640--h=960'))).toEqual({ width: 640, height: 960 })
    expect(imageSizeFromUrl(`${url('')}?--w=716--h=428`)).toEqual({ width: 716, height: 428 })
    expect(imageSizeFromUrl(url(''))).toBeUndefined()
  })
})

describe('eventShareImage', () => {
  it('uses the large card for landscape art only', () => {
    expect(eventShareImage(url('--w=1280--h=720')).twitterCard).toBe('summary_large_image')
    expect(eventShareImage(url('--w=640--h=960')).twitterCard).toBe('summary')
    expect(eventShareImage(url('--w=554--h=554')).twitterCard).toBe('summary')
    expect(eventShareImage(url(''))).toMatchObject({ twitterCard: 'summary', imageSize: undefined })
  })

  it('leaves an event without a poster to the default image', () => {
    expect(eventShareImage(null)).toEqual({})
  })
})

describe('eventIntro', () => {
  const emcee = (alias: string) => ({ _id: alias, alias })
  const event = {
    name: 'Unibersikulo 7',
    date: '2019-08-09T16:00:00Z',
    league: { _id: 'l', name: 'FlipTop' },
    location: { _id: 'v', name: 'TIU Theater' },
  }

  it('gives the facts and the most viewed battle without a winner', () => {
    expect(
      eventIntro(event, [
        { _id: '1', name: 'A vs B', emcees: [emcee('A'), emcee('B')], winners: [emcee('B')], youtubeViews: 10 },
        { _id: '2', name: 'C vs D', emcees: [emcee('C'), emcee('D')], youtubeViews: 2500 },
      ]),
    ).toBe(
      'Unibersikulo 7 was a FlipTop battle rap event on August 10, 2019 at TIU Theater, with 2 battles and 4 emcees. The most viewed is C vs D, with 2,500 YouTube views.',
    )
  })

  it('leaves out what is not recorded', () => {
    expect(
      eventIntro({ name: 'Ahon', date: '', league: null, location: null }, [
        { _id: '1', name: 'A vs B', emcees: [emcee('A'), emcee('B')] },
      ]),
    ).toBe('Ahon was a battle rap event, with 1 battle and 2 emcees.')
  })
})
