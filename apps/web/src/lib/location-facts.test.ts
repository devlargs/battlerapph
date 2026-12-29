import { describe, expect, it } from 'vitest'

import { locationFactChoices } from './location-facts'

const location = {
  name: 'Tondo Covered Court',
  region: 'NCR',
  province: 'Metro Manila',
  address: '12 Rizal St, Tondo',
  imageSource: 'venue.jpg',
  googleEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m3!1d3862.0!2d121.07!3d14.63',
}

describe('locationFactChoices', () => {
  it('lists every fact with what the page shows', () => {
    const choices = locationFactChoices(location, 3)
    expect(choices.map((choice) => choice.label)).toEqual([
      'Venue name',
      'Region',
      'Province',
      'Address',
      'Picture',
      'Map',
      'Events held here',
    ])
    const listed = Object.fromEntries(choices.map((choice) => [choice.label, choice.listed]))
    expect(listed).toMatchObject({
      'Venue name': 'Tondo Covered Court',
      Region: 'NCR',
      Province: 'Metro Manila',
      Address: '12 Rizal St, Tondo',
      Picture: 'Shown',
      Map: 'Shown',
      'Events held here': '3 events',
    })
  })

  it('says what is missing', () => {
    const choices = locationFactChoices(
      { ...location, region: null, province: null, address: null, imageSource: null, googleEmbedUrl: null },
      0,
    )
    const listed = Object.fromEntries(choices.map((choice) => [choice.label, choice.listed]))
    expect(listed).toMatchObject({
      Region: 'Not recorded',
      Province: 'Not recorded',
      Address: 'Not recorded',
      Picture: 'No picture',
      Map: 'No map',
      'Events held here': 'No events logged yet',
    })
    expect(
      locationFactChoices({ ...location, googleEmbedUrl: null, googleMapsUrl: 'https://maps.app.goo.gl/abc' }, 1).find(
        (choice) => choice.label === 'Map',
      )?.listed,
    ).toBe('Link only')
    expect(locationFactChoices(location, null).at(-1)?.listed).toBe('Loading…')
    expect(locationFactChoices(location, 1).at(-1)?.listed).toBe('1 event')
  })
})
