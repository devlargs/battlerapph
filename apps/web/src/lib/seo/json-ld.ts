import type { BattleSeo } from '#/lib/seo/battle-seo'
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

export function organizationJsonLd(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: baseUrl,
  }
}

export function webSiteJsonLd(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: baseUrl,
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

export function videoObjectJsonLd(seo: BattleSeo, baseUrl: string) {
  if (!seo.youtubeId) return null

  const url = `${baseUrl}${seo.canonicalPath}`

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
    ...(seo.eventDate ? { uploadDate: new Date(seo.eventDate).toISOString() } : {}),
    embedUrl: `https://www.youtube.com/embed/${seo.youtubeId}`,
    url,
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: baseUrl,
    },
    ...(seo.emcees.length
      ? {
          actor: seo.emcees.map((alias) => ({
            '@type': 'Person',
            name: alias,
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
