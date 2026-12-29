import { describe, expect, it } from 'vitest'
import { venueMap } from './venue-map'

const EMBED =
  'https://www.google.com/maps/embed?pb=!1m3!1d3862.0!2d121.0739279!3d14.6335923!3m3!1m2!1s0x3397b7006db9b0db%3A0xbdd952c642e4450c!2sX'
const SHARE = 'https://maps.app.goo.gl/abc'

describe('venueMap', () => {
  it('frames an embed address and links to its place', () => {
    expect(venueMap({ googleEmbedUrl: EMBED })).toEqual({
      embedUrl: EMBED,
      linkUrl: 'https://www.google.com/maps?cid=13680056354593850636',
      coordinates: { latitude: 14.6335923, longitude: 121.0739279 },
    })
  })

  it('prefers the stored link', () => {
    expect(venueMap({ googleEmbedUrl: EMBED, googleMapsUrl: SHARE }).linkUrl).toBe(SHARE)
  })

  it('never frames a share link', () => {
    expect(venueMap({ googleEmbedUrl: SHARE })).toEqual({ embedUrl: null, linkUrl: SHARE, coordinates: null })
  })

  it('never frames a cut-off embed address but still links to its place', () => {
    const cutOff = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.0!2d125.0654247!3d6.997974!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32f8f99c36848f13%3A0x999f4f6db6cdf8ef!2sYam'
    expect(venueMap({ googleEmbedUrl: cutOff })).toMatchObject({
      embedUrl: null,
      linkUrl: 'https://www.google.com/maps?cid=11069653741736949999',
    })
  })

  it('ignores addresses that are not Google Maps', () => {
    expect(venueMap({ googleEmbedUrl: 'http://abc.com', googleMapsUrl: 'javascript:alert(1)' })).toEqual({
      embedUrl: null,
      linkUrl: null,
      coordinates: null,
    })
  })
})
