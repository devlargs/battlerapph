import { describe, expect, it } from 'vitest'
import type { EmceeDetail, LocationEvent, TournamentDetail } from '@battlerapph/data'
import {
  eventJsonLd,
  leagueJsonLd,
  profilePageJsonLd,
  tournamentJsonLd,
  venueJsonLd,
} from './entity-json-ld'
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

  it('gives the real name after the other aliases', () => {
    const ld = profilePageJsonLd(
      { ...emcee, firstName: 'Juan', lastName: 'Cruz', otherAliases: ['D'] },
      'https://example.com',
    )
    expect(ld.mainEntity).toMatchObject({
      givenName: 'Juan',
      familyName: 'Cruz',
      alternateName: ['D', 'Juan Cruz'],
    })
  })

  it('carries a first name alone and no name when none is on record', () => {
    const firstOnly = profilePageJsonLd({ ...emcee, firstName: 'Juan' }, 'https://example.com')
    expect(firstOnly.mainEntity).toMatchObject({ givenName: 'Juan', alternateName: ['Juan'] })
    expect(firstOnly.mainEntity).not.toHaveProperty('familyName')

    const none = profilePageJsonLd(emcee, 'https://example.com')
    expect(none.mainEntity).not.toHaveProperty('givenName')
    expect(none.mainEntity).not.toHaveProperty('alternateName')
  })

  it('lists accolades as awards without emoji', () => {
    const ld = profilePageJsonLd(
      { ...emcee, accolades: ['🥉 Dos Por Dos Semi-Finalist', '🏆 Isabuhay 2016 Champion'] },
      'https://example.com',
    )
    expect(ld.mainEntity).toMatchObject({
      award: ['Dos Por Dos Semi-Finalist', 'Isabuhay 2016 Champion'],
    })
    expect(profilePageJsonLd(emcee, 'https://example.com').mainEntity).not.toHaveProperty('award')
  })

  it('does not list the alias as an alternate name', () => {
    const ld = profilePageJsonLd({ ...emcee, firstName: 'Damsa' }, 'https://example.com')
    expect(ld.mainEntity).not.toHaveProperty('alternateName')
  })

  it('describes a profile page about a person in their leagues', () => {
    const ld = profilePageJsonLd(emcee, 'https://example.com', {
      leagues: [
        { _id: 'lg_1', name: 'FlipTop', slug: 'fliptop' },
        { _id: 'lg_2', name: 'Sunugan' },
      ],
    })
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

  it('lists the events the person performed at, with their venues', () => {
    const ld = profilePageJsonLd(emcee, 'https://example.com', {
      description: 'Damsa has 5 recorded battles.',
      events: [
        {
          _id: 'evt_1',
          name: 'Unibersikulo 7',
          slug: 'unibersikulo-7',
          date: '2019-08-09T16:00:00+00:00',
          league: { _id: 'lg_1', name: 'FlipTop', slug: 'fliptop' },
          venue: { _id: 'loc_1', name: 'Tiu Theater', address: '1 Ayala Ave', province: 'Metro Manila' },
        },
      ],
    })
    expect(ld.mainEntity).toMatchObject({
      description: 'Damsa has 5 recorded battles.',
      performerIn: [
        {
          '@type': 'Event',
          url: 'https://example.com/events/unibersikulo-7',
          startDate: '2019-08-10',
          location: { name: 'Tiu Theater', address: { streetAddress: '1 Ayala Ave' } },
          organizer: { name: 'FlipTop' },
          performer: { name: 'Damsa' },
        },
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
      founderProfiles: [
        {
          _id: 'fnd_1',
          alias: 'Anygma',
          firstName: 'Alaric Riam',
          lastName: 'Yuson',
          image: null,
          website: null,
          facebook: 'https://www.facebook.com/anygma',
          instagram: null,
          twitter: null,
          youtube: 'https://www.youtube.com/@anygma',
          spotify: null,
          emcee: { _id: 'emc_1', alias: 'Anygma', slug: 'anygma' },
        },
      ],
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
      founder: [
        {
          '@type': 'Person',
          name: 'Anygma',
          alternateName: 'Alaric Riam Yuson',
          url: 'https://example.com/emcees/anygma',
          sameAs: ['https://www.facebook.com/anygma', 'https://www.youtube.com/@anygma'],
        },
      ],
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

describe('venueJsonLd events', () => {
  it('lists the events given, with name, date, address and link', () => {
    const events: LocationEvent[] = [{ _id: 'evt_1', name: 'Ahon 16', slug: 'ahon-16', date: '2025-12-13T16:00:00+00:00' }]
    const ld = venueJsonLd(
      { _id: 'loc_1', name: 'TIU Theater', slug: 'tiu-theater', province: 'Metro Manila', address: 'Makati', googleEmbedUrl: 'https://www.google.com/maps/embed?pb=!2d121.0739279!3d14.6335923!1s0x33:0x10', googleMapsUrl: 'https://maps.app.goo.gl/abc' },
      'https://example.com',
      events,
      { evt_1: [{ _id: 'emc_1', alias: 'Loonie', slug: 'loonie' }] },
    )
    expect(ld).toMatchObject({
      '@type': 'EventVenue',
      hasMap: 'https://maps.app.goo.gl/abc',
      geo: { '@type': 'GeoCoordinates', latitude: 14.6335923, longitude: 121.0739279 },
    })
    expect(ld.event).toEqual([
      expect.objectContaining({
        '@type': 'Event',
        name: 'Ahon 16',
        url: 'https://example.com/events/ahon-16',
        startDate: '2025-12-14',
        endDate: '2025-12-14',
        performer: [{ '@type': 'Person', name: 'Loonie', url: 'https://example.com/emcees/loonie' }],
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

  it('lists the site\'s own profile', () => {
    expect(organization).toHaveProperty('sameAs', ['https://ko-fi.com/battlerapph'])
  })

  it('gives both entries a fixed id, a description and the alternate names', () => {
    expect(organization['@id']).toBe('https://example.com/#organization')
    expect(website['@id']).toBe('https://example.com/#website')
    for (const entry of [organization, website]) {
      expect(entry.alternateName).toEqual(['Battle Rap Philippines', 'BattleRapPH', 'example.com'])
      expect(entry.description).toContain('FlipTop')
    }
  })

  it('describes the site in the words people search for', () => {
    for (const phrase of ['Battle Rap PH', 'Battle Rap Philippines', 'rap battle', 'FlipTop']) {
      expect(website.description).toContain(phrase)
    }
  })

  it('links the website to the organisation', () => {
    expect(website).toMatchObject({ publisher: { '@id': 'https://example.com/#organization' }, inLanguage: ['en-PH', 'fil'] })
  })
})

describe('eventJsonLd performers', () => {
  it('gives every performer the address of their page', () => {
    const performers = [
      { _id: 'emc_1', alias: 'Batas', slug: 'batas' },
      { _id: 'emc_2', alias: 'Mhot' },
    ]
    expect(eventJsonLd(event, performers, null, 'https://example.com').performer).toEqual([
      { '@type': 'Person', name: 'Batas', url: 'https://example.com/emcees/batas' },
      { '@type': 'Person', name: 'Mhot', url: 'https://example.com/emcees/emc_2' },
    ])
  })
})

describe('tournamentJsonLd', () => {
  const base = 'https://example.com'
  const tournament: TournamentDetail = {
    _id: 'trn_1',
    name: 'Isabuhay 2013',
    slug: 'isabuhay-2013',
    image: null,
    type: 'ONE_VS_ONE',
    size: 16,
    isComplete: true,
    league: { _id: 'lg', name: 'FlipTop', slug: 'fliptop' },
    yearCommenced: 2013,
    startDate: '2013-02-07T16:00:00+00:00',
    endDate: '2013-12-21T00:00:00+00:00',
    updatedAt: null,
    matches: [],
    entrants: [],
    emcees: [{ _id: 'emc_a', alias: 'Aklas', slug: 'aklas', image: null }],
    battles: [],
    venues: [
      { _id: 'loc_1', name: 'B-Side', slug: 'b-side', address: 'Malugay St', province: 'Metro Manila' },
      { _id: 'loc_2', name: 'Somewhere', slug: null },
    ],
    previous: null,
    next: null,
  }

  it('gives the dates, league, venues and performers', () => {
    expect(tournamentJsonLd(tournament, base, 'The bracket.')).toMatchObject({
      '@type': 'Event',
      url: `${base}/tournaments/isabuhay-2013`,
      description: 'The bracket.',
      startDate: '2013-02-08',
      endDate: '2013-12-21',
      organizer: { name: 'FlipTop', url: `${base}/leagues/fliptop` },
      location: [
        { name: 'B-Side', address: { streetAddress: 'Malugay St', addressCountry: 'PH' } },
        { name: 'Somewhere', address: { addressCountry: 'PH' } },
      ],
      performer: [{ name: 'Aklas', url: `${base}/emcees/aklas` }],
    })
  })

  it('always has a location', () => {
    expect(tournamentJsonLd({ ...tournament, venues: [] }, base, '')?.location).toMatchObject([
      { name: 'Philippines' },
    ])
  })

  it('leaves out an undated tournament', () => {
    expect(tournamentJsonLd({ ...tournament, startDate: null }, base, '')).toBeNull()
  })
})
