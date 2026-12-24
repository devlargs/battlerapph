import { describe, expect, it } from 'vitest'
import type { EmceeDetail, LocationEvent } from '@battlerapph/data'
import { eventJsonLd, leagueJsonLd, placeJsonLd, profilePageJsonLd } from './entity-json-ld'
import { siteJsonLd } from './json-ld'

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
    const ld = profilePageJsonLd(emcee, 'https://example.com', [
      { _id: 'lg_1', name: 'FlipTop', slug: 'fliptop' },
      { _id: 'lg_2', name: 'Sunugan' },
    ])
    expect(ld['@type']).toBe('ProfilePage')
    expect(ld.dateModified).toBe('2026-12-01T00:00:00Z')
    expect(ld.mainEntity).not.toHaveProperty('@context')
    expect(ld.mainEntity).toMatchObject({
      '@type': 'Person',
      name: 'Damsa',
      url: 'https://example.com/emcees/damsa',
      memberOf: [
        { '@type': 'Organization', name: 'FlipTop', url: 'https://example.com/leagues/fliptop' },
        { '@type': 'Organization', name: 'Sunugan', url: 'https://example.com/leagues/lg_2' },
      ],
    })
  })
})

describe('leagueJsonLd', () => {
  it('describes the league with its address here, founders and official links', () => {
    const league = {
      _id: 'lg_1',
      name: 'FlipTop',
      slug: 'fliptop',
      about: 'A battle league.',
      image: null,
      website: 'https://www.fliptop.com.ph',
      facebook: null,
      instagram: null,
      twitter: null,
      founders: ['Anygma'],
      eventCount: 1,
      battleCount: 1,
      emceeCount: 2,
      topBattles: [],
      latestEvents: [],
    }
    expect(leagueJsonLd(league, 'https://example.com')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'FlipTop',
      url: 'https://example.com/leagues/fliptop',
      description: 'A battle league.',
      founder: [{ '@type': 'Person', name: 'Anygma' }],
      sameAs: ['https://www.fliptop.com.ph'],
    })
  })
})

describe('eventJsonLd organizer', () => {
  it('names the league with its address', () => {
    const league = { _id: 'lg_1', name: 'FlipTop', slug: 'fliptop' }
    expect(eventJsonLd({ ...event, league }, [], null, 'https://example.com').organizer).toEqual({
      '@type': 'Organization',
      name: 'FlipTop',
      url: 'https://example.com/leagues/fliptop',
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

describe('siteJsonLd', () => {
  const [organization, website] = siteJsonLd('https://example.com')['@graph']

  it('carries the site logo', () => {
    expect(organization).toHaveProperty('logo', 'https://example.com/logo512.png')
  })

  it('gives both entries a fixed id, a description and the alternate names', () => {
    expect(organization['@id']).toBe('https://example.com/#organization')
    expect(website['@id']).toBe('https://example.com/#website')
    for (const entry of [organization, website]) {
      expect(entry.alternateName).toEqual(['Battle Rap Philippines', 'BattleRapPH'])
      expect(entry.description).toContain('FlipTop')
    }
  })

  it('links the website to the organisation', () => {
    expect(website).toMatchObject({ publisher: { '@id': 'https://example.com/#organization' }, inLanguage: ['en-PH', 'fil'] })
  })
})
