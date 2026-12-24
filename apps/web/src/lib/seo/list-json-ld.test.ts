import { describe, expect, it } from 'vitest'
import { placeRefJsonLd } from './entity-json-ld'
import { itemListJsonLd } from './list-json-ld'

describe('itemListJsonLd', () => {
  it('describes each venue as a place with its address', () => {
    const base = 'https://battlerapph.com'
    const venue = { _id: 'loc_1', slug: 'cap-center', name: 'Cap Center', address: 'Osmeña Blvd', province: 'Cebu', region: 'Central Visayas' }
    const list = itemListJsonLd(
      { name: 'Venues', itemPaths: ['/locations/cap-center'], items: [placeRefJsonLd(venue, base)] },
      base,
    )
    expect(list.itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      url: `${base}/locations/cap-center`,
      item: {
        '@type': 'Place',
        name: 'Cap Center',
        url: `${base}/locations/cap-center`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Osmeña Blvd',
          addressLocality: 'Cebu',
          addressRegion: 'Central Visayas',
          addressCountry: 'PH',
        },
      },
    })
  })
})
