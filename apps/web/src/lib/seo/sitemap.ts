import type { BattleYear, EmceeLetter, EventYear } from '@battlerapph/data'
import { PRIVACY_POLICY, TERMS } from '#/constants/legal'
import { ABOUT_LAST_UPDATED, CONTACT_LAST_UPDATED } from '#/constants/text-pages'
import { EMCEES_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import { battlesPath, battleYearPath, emceesPath, eventYearPath } from '#/lib/seo/list-search'

export type SitemapVideo = {
  title: string
  description: string
  thumbnailUrl: string
  playerUrl: string
  publicationDate?: string
  durationSeconds?: number
}

export type SitemapEntry = {
  path: string
  lastmod?: string
  video?: SitemapVideo
}

export const SITEMAP_KINDS = ['battles', 'emcees', 'events', 'locations', 'tournaments', 'leagues'] as const

export type SitemapKind = (typeof SITEMAP_KINDS)[number]

export type SitemapFile = { kind: 'pages' } | { kind: SitemapKind; page: number }

export type SitemapSlices = Record<SitemapKind, (string | null)[]>

export const SITEMAP_CHUNK_SIZE = 10000

const TEXT_PAGE_ENTRIES = [
  { path: '/about', lastmod: ABOUT_LAST_UPDATED },
  { path: '/contact', lastmod: CONTACT_LAST_UPDATED },
  { path: '/privacy', lastmod: PRIVACY_POLICY.lastUpdated },
  { path: '/terms', lastmod: TERMS.lastUpdated },
]

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function toLastmod(value?: string | null): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString().slice(0, 10)
}

export function latestOf(values: (string | null | undefined)[]): string | undefined {
  let latest: { value: string; time: number } | undefined
  for (const value of values) {
    if (!value) continue
    const time = new Date(value).getTime()
    if (Number.isNaN(time)) continue
    if (!latest || time > latest.time) latest = { value, time }
  }
  return latest?.value
}

export function sitemapFileName(file: SitemapFile): string {
  if (file.kind === 'pages' || file.page === 1) return `${file.kind}.xml`
  return `${file.kind}-${file.page}.xml`
}

export function parseSitemapFile(name: string): SitemapFile | null {
  if (name === 'pages.xml') return { kind: 'pages' }
  const match = /^([a-z]+)(?:-([2-9]|[1-9]\d+))?\.xml$/.exec(name)
  if (!match) return null
  const kind = SITEMAP_KINDS.find((candidate) => candidate === match[1])
  if (!kind) return null
  return { kind, page: match[2] ? Number(match[2]) : 1 }
}

function videoXml(video: SitemapVideo): string {
  const fields: [string, string | number | undefined][] = [
    ['thumbnail_loc', video.thumbnailUrl],
    ['title', video.title],
    ['description', video.description],
    ['player_loc', video.playerUrl],
    ['duration', video.durationSeconds],
    ['publication_date', video.publicationDate],
  ]
  const lines = fields
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `      <video:${name}>${escapeXml(String(value))}</video:${name}>`)
  return `    <video:video>\n${lines.join('\n')}\n    </video:video>`
}

function wrapLoc(
  tag: 'url' | 'sitemap',
  loc: string,
  lastmod?: string | null,
  video?: SitemapVideo,
): string {
  const date = toLastmod(lastmod)
  const parts = [`    <loc>${escapeXml(loc)}</loc>`]
  if (date) parts.push(`    <lastmod>${date}</lastmod>`)
  if (video) parts.push(videoXml(video))
  return `  <${tag}>\n${parts.join('\n')}\n  </${tag}>`
}

export function buildSitemapXml(entries: SitemapEntry[], baseUrl: string): string {
  const urls = entries
    .map((entry) => wrapLoc('url', `${baseUrl}${entry.path}`, entry.lastmod, entry.video))
    .join('\n')
  const videoNamespace = entries.some((entry) => entry.video)
    ? ' xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'
    : ''

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${videoNamespace}>
${urls}
</urlset>
`
}

export function sitemapIndexEntries(slices: SitemapSlices): SitemapEntry[] {
  const pages: SitemapEntry = {
    path: `/sitemaps/${sitemapFileName({ kind: 'pages' })}`,
    lastmod: latestOf([
      ...SITEMAP_KINDS.flatMap((kind) => slices[kind]),
      ...TEXT_PAGE_ENTRIES.map((entry) => entry.lastmod),
    ]),
  }
  const kinds = SITEMAP_KINDS.flatMap((kind) =>
    slices[kind].map((lastmod, index) => ({
      path: `/sitemaps/${sitemapFileName({ kind, page: index + 1 })}`,
      lastmod: lastmod ?? undefined,
    })),
  )
  return [pages, ...kinds]
}

export function buildSitemapIndexXml(slices: SitemapSlices, baseUrl: string): string {
  const sitemaps = sitemapIndexEntries(slices)
    .map((entry) => wrapLoc('sitemap', `${baseUrl}${entry.path}`, entry.lastmod))
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps}
</sitemapindex>
`
}

export function staticPageEntries(
  slices: SitemapSlices,
  years: BattleYear[],
  letters: EmceeLetter[],
  eventYears: EventYear[],
): SitemapEntry[] {
  const latest = (kind: SitemapKind) => latestOf(slices[kind])
  const overall = latestOf(SITEMAP_KINDS.flatMap((kind) => slices[kind]))
  return [
    { path: '/', lastmod: overall },
    { path: '/battles', lastmod: latest('battles') },
    { path: battlesPath({ sort: 'recent', page: 1 }), lastmod: latest('battles') },
    ...years.map(({ year, updatedAt }) => ({
      path: battleYearPath(year),
      lastmod: updatedAt ?? undefined,
    })),
    { path: '/emcees', lastmod: latest('emcees') },
    ...letters.map(({ letter, updatedAt }) => ({
      path: emceesPath({ ...EMCEES_SEARCH_DEFAULTS, letter }),
      lastmod: updatedAt ?? undefined,
    })),
    { path: '/events', lastmod: latest('events') },
    ...eventYears.map(({ year, updatedAt }) => ({
      path: eventYearPath(year),
      lastmod: updatedAt ?? undefined,
    })),
    { path: '/locations', lastmod: latest('locations') },
    { path: '/tournaments', lastmod: latest('tournaments') },
    { path: '/leagues', lastmod: latest('leagues') },
    ...TEXT_PAGE_ENTRIES,
  ]
}
