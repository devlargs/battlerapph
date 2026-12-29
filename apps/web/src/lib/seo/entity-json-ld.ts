import { SITE_NAME } from '#/lib/seo/head-tags'
import { accoladeNames, emceeFullName } from '#/lib/seo/page-snippets'
import { venueMap } from '#/lib/venue-map'
import {
  emceePath,
  leaguePath,
  type EmceeDetail,
  type EventBattleEmcee,
  type EmceeEvent,
  type EventDetail,
  type LeagueDetail,
  type LeagueFounder,
  type LeagueRef,
  type LocationDetail,
  type LocationEvent,
  type LocationLineups,
  type LocationPerformer,
  locationPath,
  type LocationSummary,
  type TournamentDetail,
  tournamentPath,
} from '@battlerapph/data'
import { formatIsoDate, stripHtml, truncate } from '@battlerapph/utils'

export function compact<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => {
      if (entry === undefined || entry === null || entry === '') return false
      if (Array.isArray(entry) && entry.length === 0) return false
      return true
    }),
  ) as T
}

export function locationAddress(location: {
  address?: string | null
  province?: string | null
  region?: string | null
}) {
  const address = compact({
    '@type': 'PostalAddress',
    streetAddress: location.address ?? undefined,
    addressLocality: location.province ?? undefined,
    addressRegion: location.region ?? undefined,
    addressCountry: 'PH',
  })

  return Object.keys(address).length > 2 ? address : undefined
}

export function leagueRefJsonLd(league: LeagueRef, baseUrl: string) {
  return {
    '@type': 'Organization',
    name: league.name,
    url: `${baseUrl}${leaguePath(league)}`,
  }
}

function founderJsonLd(founder: LeagueFounder, baseUrl: string) {
  return compact({
    '@type': 'Person',
    name: founder.alias,
    alternateName: emceeFullName(founder) ?? undefined,
    url: founder.emcee ? `${baseUrl}${emceePath(founder.emcee)}` : undefined,
    image: founder.image ?? undefined,
    sameAs: [
      founder.website,
      founder.facebook,
      founder.instagram,
      founder.twitter,
      founder.youtube,
      founder.spotify,
    ].filter((entry): entry is string => Boolean(entry)),
  })
}

export function leagueJsonLd(league: LeagueDetail, baseUrl: string) {
  return compact({
    '@context': 'https://schema.org',
    ...leagueRefJsonLd(league, baseUrl),
    description: league.about ? truncate(stripHtml(league.about), 300) : undefined,
    logo: league.image ?? undefined,
    image: league.image ?? undefined,
    founder: league.founderProfiles.map((founder) => founderJsonLd(founder, baseUrl)),
    sameAs: [league.website, league.facebook, league.instagram, league.twitter].filter(
      (entry): entry is string => Boolean(entry),
    ),
  })
}

function performedEventJsonLd(event: EmceeEvent, performer: string, baseUrl: string) {
  const day = formatIsoDate(event.date)

  return compact({
    '@type': 'Event',
    name: event.name,
    url: `${baseUrl}/events/${event.slug ?? event._id}`,
    description: `${event.name}, a battle rap event at ${event.venue.name}.`,
    startDate: day,
    endDate: day,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: event.imageSource ?? undefined,
    location: compact({
      '@type': 'Place',
      name: event.venue.name,
      address: locationAddress(event.venue),
    }),
    organizer: event.league ? leagueRefJsonLd(event.league, baseUrl) : undefined,
    performer: { '@type': 'Person', name: performer },
  })
}

type ProfileContext = {
  leagues?: LeagueRef[]
  events?: EmceeEvent[]
  description?: string
}

function alternateNames(emcee: EmceeDetail): string[] | undefined {
  const fullName = emceeFullName(emcee)
  const aliases = emcee.otherAliases ?? []
  const taken = new Set(aliases.map((alias) => alias.toLowerCase()))
  const names = fullName && !taken.has(fullName.toLowerCase()) ? [...aliases, fullName] : aliases
  return names.length ? names : undefined
}

export function personJsonLd(
  emcee: EmceeDetail,
  baseUrl: string,
  { leagues = [], events = [], description }: ProfileContext = {},
) {
  const slug = emcee.slug ?? emcee._id
  const hometown = emcee.hometown?.[0]

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: emcee.alias,
    alternateName: alternateNames(emcee),
    givenName: emcee.firstName?.trim() || undefined,
    familyName: emcee.lastName?.trim() || undefined,
    url: `${baseUrl}/emcees/${slug}`,
    image: emcee.imageSource ?? emcee.image ?? undefined,
    description: description ? truncate(description, 300) : undefined,
    award: accoladeNames(emcee.accolades),
    jobTitle: 'Battle Rapper',
    memberOf: leagues.map((league) => leagueRefJsonLd(league, baseUrl)),
    performerIn: events.map((event) => performedEventJsonLd(event, emcee.alias, baseUrl)),
    homeLocation: hometown
      ? compact({
          '@type': 'Place',
          address: compact({
            '@type': 'PostalAddress',
            addressLocality: hometown.city ?? undefined,
            addressRegion: hometown.province,
            addressCountry: 'PH',
          }),
        })
      : undefined,
    sameAs: [
      emcee.twitter,
      emcee.youtube,
      emcee.facebook,
      emcee.spotify,
      emcee.instagram,
    ].filter((entry): entry is string => Boolean(entry)),
  })
}

export function profilePageJsonLd(
  emcee: EmceeDetail,
  baseUrl: string,
  profile: ProfileContext = {},
) {
  const { '@context': _context, ...person } = personJsonLd(emcee, baseUrl, profile)

  return compact({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: person.url,
    dateModified: emcee.updatedAt || undefined,
    mainEntity: person,
  })
}

function performerJsonLd(emcee: LocationPerformer, baseUrl: string) {
  return {
    '@type': 'Person',
    name: emcee.alias,
    url: `${baseUrl}/emcees/${emcee.slug ?? emcee._id}`,
  }
}

export function eventJsonLd(
  event: EventDetail,
  performers: EventBattleEmcee[],
  place: LocationDetail | null,
  baseUrl: string,
  description?: string,
) {
  const slug = event.slug ?? event._id
  const startDate = event.date ? formatIsoDate(event.date) : undefined

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    url: `${baseUrl}/events/${slug}`,
    description,
    startDate,
    endDate: startDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: event.imageSource ?? event.image ?? undefined,
    location: place
      ? compact({
          '@type': 'Place',
          name: place.name,
          address: locationAddress(place),
        })
      : event.location
        ? { '@type': 'Place', name: event.location.name }
        : undefined,
    organizer: event.league
      ? leagueRefJsonLd(event.league, baseUrl)
      : { '@type': 'Organization', name: SITE_NAME, url: baseUrl },
    performer: performers.map((emcee) => performerJsonLd(emcee, baseUrl)),
  })
}

export function tournamentJsonLd(
  tournament: TournamentDetail,
  baseUrl: string,
  description: string,
) {
  if (!tournament.startDate) return null
  const country = { '@type': 'PostalAddress', addressCountry: 'PH' }
  const venues = tournament.venues.map((venue) => ({
    ...placeRefJsonLd(venue, baseUrl),
    address: locationAddress(venue) ?? country,
  }))

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: tournament.name,
    url: `${baseUrl}${tournamentPath(tournament)}`,
    description,
    startDate: formatIsoDate(tournament.startDate),
    endDate: formatIsoDate(tournament.endDate ?? tournament.startDate),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: tournament.image ?? undefined,
    location: venues.length
      ? venues
      : [{ '@type': 'Place', name: 'Philippines', address: country }],
    organizer: tournament.league ? leagueRefJsonLd(tournament.league, baseUrl) : undefined,
    performer: tournament.emcees.map((emcee) => performerJsonLd(emcee, baseUrl)),
  })
}

export function placeRefJsonLd(location: LocationSummary, baseUrl: string) {
  return compact({
    '@type': 'Place',
    name: location.name,
    url: `${baseUrl}${locationPath(location)}`,
    address: locationAddress(location),
  })
}

export function venueJsonLd(
  location: LocationDetail,
  baseUrl: string,
  events: LocationEvent[] = [],
  lineups: LocationLineups = {},
) {
  const { linkUrl, coordinates } = venueMap(location)
  const address = locationAddress(location)

  return compact({
    '@context': 'https://schema.org',
    '@type': 'EventVenue',
    name: location.name,
    url: `${baseUrl}${locationPath(location)}`,
    image: location.imageSource ?? undefined,
    address,
    hasMap: linkUrl ?? undefined,
    geo: coordinates ? { '@type': 'GeoCoordinates', ...coordinates } : undefined,
    event: events.map((event) => {
      const day = event.date ? formatIsoDate(event.date) : undefined
      return compact({
        '@type': 'Event',
        name: event.name,
        url: `${baseUrl}/events/${event.slug ?? event._id}`,
        startDate: day,
        endDate: day,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: compact({ '@type': 'EventVenue', name: location.name, address }),
        performer: lineups[event._id]?.map((emcee) => performerJsonLd(emcee, baseUrl)),
      })
    }),
  })
}
