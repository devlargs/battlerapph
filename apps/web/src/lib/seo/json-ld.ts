import type { BattleSeo } from '#/lib/seo/battle-seo'
import { DEFAULT_DESCRIPTION } from '#/config/site'
import { SITE_NAME } from '#/lib/seo/head-tags'
import { youtubeThumbnailUrl } from '@battlerapph/utils'

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

export type Crumb = { name: string; path: string }

export function ldScript(value: unknown) {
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

const ALTERNATE_NAMES = ['Battle Rap Philippines', 'BattleRapPH']

export function organizationId(baseUrl: string): string {
  return `${baseUrl}/#organization`
}

function organizationNode(baseUrl: string) {
  return {
    '@type': 'Organization',
    '@id': organizationId(baseUrl),
    name: SITE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: baseUrl,
    logo: `${baseUrl}/logo512.png`,
    description:
      'A community archive of Philippine battle rap: FlipTop lyrics and transcripts, emcee records, events and venues.',
    areaServed: { '@type': 'Country', name: 'Philippines' },
  }
}

function webSiteNode(baseUrl: string) {
  return {
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: SITE_NAME,
    alternateName: ALTERNATE_NAMES,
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
  seo: Pick<BattleSeo, 'youtubePublishedAt' | 'eventDate' | 'createdAt'>,
): string | undefined {
  return isoDate(seo.youtubePublishedAt) ?? isoDate(seo.eventDate) ?? isoDate(seo.createdAt)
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

export function videoObjectJsonLd(seo: BattleSeo, baseUrl: string) {
  if (!seo.youtubeId) return null

  const url = `${baseUrl}${seo.canonicalPath}`
  const uploadDate = videoUploadDate(seo)
  const duration = isoDuration(seo.youtubeDurationSeconds)

  const clips = seo.rounds.map((round) => ({
    '@type': 'Clip',
    name: `Round ${round.roundNumber}${round.speaker ? `: ${round.speaker}` : ''}`,
    startOffset: Math.max(0, Math.floor(round.timestamp)),
    url: `${url}?t=${Math.max(0, Math.floor(round.timestamp))}`,
  }))

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: seo.name,
    description: seo.description,
    thumbnailUrl: [youtubeThumbnailUrl(seo.youtubeId)],
    ...(uploadDate ? { uploadDate } : {}),
    ...(duration ? { duration } : {}),
    embedUrl: `https://www.youtube.com/embed/${seo.youtubeId}`,
    url,
    publisher: {
      '@type': 'Organization',
      '@id': organizationId(baseUrl),
      name: SITE_NAME,
      url: baseUrl,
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
    ...(seo.emceeLinks.length
      ? {
          actor: seo.emceeLinks.map((emcee) => ({
            '@type': 'Person',
            name: emcee.name,
            url: `${baseUrl}${emcee.path}`,
          })),
        }
      : {}),
    ...(clips.length > 1 ? { hasPart: clips } : {}),
  }
}

export function battleJsonLdScripts(seo: BattleSeo, baseUrl: string) {
  const video = videoObjectJsonLd(seo, baseUrl)
  const scripts = [
    ldScript(
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '/' },
          { name: 'Battles', path: '/battles' },
          { name: seo.name, path: seo.canonicalPath },
        ],
        baseUrl,
      ),
    ),
  ]

  if (video) {
    scripts.push(ldScript(video))
  }

  return scripts
}
