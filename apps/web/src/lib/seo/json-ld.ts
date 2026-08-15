import type { BattleSeo } from '#/lib/seo/battle-seo'
import { SITE_NAME } from '#/lib/seo/head-tags'

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

export function breadcrumbJsonLd(seo: BattleSeo, baseUrl: string) {
  const items = [
    { name: 'Home', item: baseUrl },
    { name: 'Battles', item: `${baseUrl}/battles` },
    { name: seo.name, item: `${baseUrl}${seo.canonicalPath}` },
  ]

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  }
}

export function videoObjectJsonLd(seo: BattleSeo, baseUrl: string) {
  if (!seo.youtubeId) return null

  const url = `${baseUrl}${seo.canonicalPath}`

  const clips = seo.rounds.map((round) => ({
    '@type': 'Clip',
    name: `Round ${round.roundNumber}${round.speaker ? ` — ${round.speaker}` : ''}`,
    startOffset: Math.max(0, Math.floor(round.timestamp)),
    url: `${url}?t=${Math.max(0, Math.floor(round.timestamp))}`,
  }))

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: seo.name,
    description: seo.description,
    thumbnailUrl: [`https://img.youtube.com/vi/${seo.youtubeId}/hqdefault.jpg`],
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
    {
      type: 'application/ld+json',
      children: safeJsonLd(breadcrumbJsonLd(seo, baseUrl)),
    },
  ]

  if (video) {
    scripts.push({
      type: 'application/ld+json',
      children: safeJsonLd(video),
    })
  }

  return scripts
}
