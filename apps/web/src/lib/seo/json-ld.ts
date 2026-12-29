import type { BattleSeo } from '#/lib/seo/battle-seo'
import { DEFAULT_DESCRIPTION, KOFI_URL } from '#/config/site'
import { ABOUT_TITLE } from '#/constants/text-pages'
import { compact, leagueRefJsonLd, locationAddress } from '#/lib/seo/entity-json-ld'
import { type LdScript, SITE_NAME } from '#/lib/seo/head-tags'
import { lyricsTitle } from '#/lib/lyrics-title'
import { formatIsoDate } from '@battlerapph/utils'

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

export type Crumb = { name: string; path: string }

export function ldScript(value: unknown): LdScript {
  return { type: 'application/ld+json', children: safeJsonLd(value) }
}

export function breadcrumbJsonLd(crumbs: Crumb[], baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: `${baseUrl}${entry.path === '/' ? '' : entry.path}`,
    })),
  }
}

export function textPageScripts(page: Crumb, baseUrl: string) {
  return [ldScript(breadcrumbJsonLd([{ name: 'Home', path: '/' }, page], baseUrl))]
}

function alternateNames(baseUrl: string): string[] {
  return ['Battle Rap Philippines', 'BattleRapPH', new URL(baseUrl).host]
}

export function organizationId(baseUrl: string): string {
  return `${baseUrl}/#organization`
}

function organizationNode(baseUrl: string) {
  return {
    '@type': 'Organization',
    '@id': organizationId(baseUrl),
    name: SITE_NAME,
    alternateName: alternateNames(baseUrl),
    url: baseUrl,
    logo: `${baseUrl}/logo512.png`,
    sameAs: [KOFI_URL],
    description:
      'A community archive of Philippine battle rap: lyrics and transcripts from FlipTop, Motus and other leagues, emcee records, events and venues.',
    areaServed: { '@type': 'Country', name: 'Philippines' },
    mainEntityOfPage: `${baseUrl}/about`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      url: `${baseUrl}/contact`,
    },
  }
}

function webSiteNode(baseUrl: string) {
  return {
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: SITE_NAME,
    alternateName: alternateNames(baseUrl),
    url: baseUrl,
    description: DEFAULT_DESCRIPTION,
    inLanguage: ['en-PH', 'fil'],
    publisher: { '@id': organizationId(baseUrl) },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/battles?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function aboutPageJsonLd(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${baseUrl}/about`,
    url: `${baseUrl}/about`,
    name: ABOUT_TITLE,
    mainEntity: organizationNode(baseUrl),
  }
}

export function siteJsonLd(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [organizationNode(baseUrl), webSiteNode(baseUrl)],
  }
}

function isoDate(value: string | undefined): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

// Google requires uploadDate: the YouTube publish time, else the event date
// (when the battle happened), else when the battle was added to the site.
export function videoUploadDate(
  seo: Pick<BattleSeo, 'youtubePublishedAt' | 'event' | 'createdAt'>,
): string | undefined {
  return isoDate(seo.youtubePublishedAt) ?? isoDate(seo.event?.date) ?? isoDate(seo.createdAt)
}

// Seconds -> ISO 8601 duration ("PT1H2M3S"); undefined when unknown.
export function isoDuration(seconds: number | undefined): string | undefined {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) return undefined
  const total = Math.round(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s ? `${s}S` : ''}`
}

function recordedAtJsonLd(seo: Pick<BattleSeo, 'event' | 'venue' | 'league'>, baseUrl: string) {
  if (!seo.event) return undefined
  const startDate = seo.event.date ? formatIsoDate(seo.event.date) : undefined

  return compact({
    '@type': 'Event',
    name: seo.event.name,
    url: `${baseUrl}${seo.event.path}`,
    startDate,
    endDate: startDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: seo.venue
      ? compact({ '@type': 'Place', name: seo.venue.name, address: locationAddress(seo.venue) })
      : undefined,
    organizer: seo.league ? leagueRefJsonLd(seo.league, baseUrl) : undefined,
  })
}

function emceesJsonLd(seo: Pick<BattleSeo, 'emceeLinks'>, baseUrl: string) {
  return seo.emceeLinks.map((emcee) => ({
    '@type': 'Person',
    name: emcee.name,
    url: `${baseUrl}${emcee.path}`,
  }))
}

export function lyricsPageJsonLd(seo: BattleSeo, baseUrl: string) {
  if (!seo.hasTranscript) return null

  const url = `${baseUrl}${seo.canonicalPath}`
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url,
    url,
    name: lyricsTitle(seo.name, seo.emcees),
    description: seo.description,
    ...(seo.emceeLinks.length ? { about: emceesJsonLd(seo, baseUrl) } : {}),
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: baseUrl },
  }
}

export function videoObjectJsonLd(seo: BattleSeo, baseUrl: string) {
  if (!seo.youtubeId) return null

  const url = `${baseUrl}${seo.canonicalPath}`
  const uploadDate = videoUploadDate(seo)
  const duration = isoDuration(seo.youtubeDurationSeconds)

  const league = seo.league ? leagueRefJsonLd(seo.league, baseUrl) : undefined
  const recordedAt = recordedAtJsonLd(seo, baseUrl)

  const clips = seo.clips.map((clip) => ({
    '@type': 'Clip',
    name: `${clip.label}: ${seo.name}`,
    startOffset: clip.startSeconds,
    url: `${url}?t=${clip.startSeconds}`,
  }))

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: seo.name,
    description: seo.description,
    thumbnailUrl: seo.thumbnailUrls,
    ...(uploadDate ? { uploadDate } : {}),
    ...(duration ? { duration } : {}),
    embedUrl: `https://www.youtube.com/embed/${seo.youtubeId}`,
    url,
    ...(league ? { publisher: league, creator: league } : {}),
    ...(recordedAt ? { recordedAt } : {}),
    potentialAction: {
      '@type': 'SeekToAction',
      target: `${url}?t={seek_to_second_number}`,
      'startOffset-input': 'required name=seek_to_second_number',
    },
    inLanguage: 'fil',
    ...(seo.youtubeViews
      ? {
          interactionStatistic: {
            '@type': 'InteractionCounter',
            interactionType: { '@type': 'WatchAction' },
            userInteractionCount: seo.youtubeViews,
          },
        }
      : {}),
    ...(seo.emceeLinks.length ? { actor: emceesJsonLd(seo, baseUrl) } : {}),
    ...(clips.length > 1 ? { hasPart: clips } : {}),
  }
}

function battleCrumbs(seo: BattleSeo): Crumb[] {
  const parents = seo.event
    ? [{ name: 'Events', path: '/events' }, { name: seo.event.name, path: seo.event.path }]
    : [{ name: 'Battles', path: '/battles' }]
  return [{ name: 'Home', path: '/' }, ...parents, { name: seo.name, path: seo.canonicalPath }]
}

export function battleJsonLdScripts(seo: BattleSeo, baseUrl: string) {
  const video = videoObjectJsonLd(seo, baseUrl)
  const lyricsPage = lyricsPageJsonLd(seo, baseUrl)
  const scripts = [ldScript(breadcrumbJsonLd(battleCrumbs(seo), baseUrl))]

  if (video) scripts.push(ldScript(video))
  if (lyricsPage) scripts.push(ldScript(lyricsPage))

  return scripts
}
