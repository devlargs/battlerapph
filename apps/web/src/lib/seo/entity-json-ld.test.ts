import { describe, expect, it } from 'vitest'
import type { EmceeDetail, LocationEvent } from '@battlerapph/data'
import { eventJsonLd, placeJsonLd, profilePageJsonLd } from './entity-json-ld'
import { organizationJsonLd } from './json-ld'

const event = {
  _id: 'e1',
  name: 'Ahon 16, Day 2',
  slug: 'ahon-16-day-2',
  date: '2025-12-13T16:00:00+00:00',
}

describe('eventJsonLd', () => {
  it('gives the start date as the Philippine calendar day', () => {
    expect(eventJsonLd(event, [], null, 'https://example.com').startDate).toBe('2025-12-14')
  })

  it('leaves out a missing date', () => {
    expect(eventJsonLd({ ...event, date: '' }, [], null, 'https://example.com')).not.toHaveProperty(
      'startDate',
    )
  })
})

describe('eventJsonLd description and end date', () => {
  it('ends on the day it starts and carries the description', () => {
    const ld = eventJsonLd(event, [], null, 'https://example.com', 'A night of battles.')
    expect(ld.endDate).toBe('2025-12-14')
    expect(ld.description).toBe('A night of battles.')
  })
})

describe('profilePageJsonLd', () => {
  const emcee: EmceeDetail = {
    _id: 'emc_1',
    alias: 'Damsa',
    slug: 'damsa',
    wins: 12,
    losses: 5,
    winRate: 0.7,
    accolades: [],
    updatedAt: '2026-12-01T00:00:00Z',
  }

  it('describes a profile page about a person in their leagues', () => {
    const ld = profilePageJsonLd(emcee, 'https://example.com', ['FlipTop', 'Sunugan'])
    expect(ld['@type']).toBe('ProfilePage')
    expect(ld.dateModified).toBe('2026-12-01T00:00:00Z')
    expect(ld.mainEntity).not.toHaveProperty('@context')
    expect(ld.mainEntity).toMatchObject({
      '@type': 'Person',
      name: 'Damsa',
      url: 'https://example.com/emcees/damsa',
      memberOf: [
        { '@type': 'Organization', name: 'FlipTop' },
        { '@type': 'Organization', name: 'Sunugan' },
      ],
    })
  })
})

describe('placeJsonLd events', () => {
  it('lists the events given, with name, date, address and link', () => {
    const events: LocationEvent[] = [{ _id: 'evt_1', name: 'Ahon 16', slug: 'ahon-16', date: '2025-12-13T16:00:00+00:00' }]
    const ld = placeJsonLd(
      { _id: 'loc_1', name: 'TIU Theater', slug: 'tiu-theater', province: 'Metro Manila', address: 'Makati' },
      'https://example.com',
      events,
    )
    expect(ld.event).toEqual([
      expect.objectContaining({
        '@type': 'Event',
        name: 'Ahon 16',
        url: 'https://example.com/events/ahon-16',
        startDate: '2025-12-14',
        location: expect.objectContaining({ name: 'TIU Theater', address: expect.objectContaining({ streetAddress: 'Makati' }) }),
      }),
    ])
  })
})

describe('organizationJsonLd', () => {
  it('carries the site logo', () => {
    expect(organizationJsonLd('https://example.com').logo).toBe('https://example.com/logo512.png')
  })
})
