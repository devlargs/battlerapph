import {
  SITEMAP_CHUNK_SIZE,
  type SitemapKind,
  type SitemapSlices,
} from '#/lib/seo/sitemap'
import type { SitemapBattleVideo } from '#/lib/seo/sitemap-video'
import {
  type BattleYear,
  callRpc,
  type EmceeLetter,
  type EventYear,
  fetchBattleYears,
  fetchEmceeLetters,
  fetchEventYears,
} from '@battlerapph/data'

export type SitemapRef = {
  handle: string
  updatedAt?: string
  video?: SitemapBattleVideo
}

type SitemapPage = {
  items: { handle: string; updatedAt?: string | null; video?: SitemapBattleVideo }[]
  totalCount: number
}

const PAGE_SIZE = 1000
const CACHE_TTL_MS = 60 * 60 * 1000

const cache = new Map<string, { value: unknown; fetchedAt: number }>()

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.fetchedAt < CACHE_TTL_MS) return hit.value as T
  const value = await load()
  cache.set(key, { value, fetchedAt: Date.now() })
  return value
}

export function fetchSitemapIndex(): Promise<SitemapSlices> {
  return cached('index', () =>
    callRpc<SitemapSlices>('web_sitemap_index', { p_chunk: SITEMAP_CHUNK_SIZE }),
  )
}

export function fetchSitemapYears(): Promise<BattleYear[]> {
  return cached('battle-years', fetchBattleYears)
}

export function fetchSitemapLetters(): Promise<EmceeLetter[]> {
  return cached('emcee-letters', fetchEmceeLetters)
}

export function fetchSitemapEventYears(): Promise<EventYear[]> {
  return cached('event-years', fetchEventYears)
}

async function loadChunk(kind: SitemapKind, page: number): Promise<SitemapRef[]> {
  const start = (page - 1) * SITEMAP_CHUNK_SIZE
  const refs: SitemapRef[] = []

  while (refs.length < SITEMAP_CHUNK_SIZE) {
    const result = await callRpc<SitemapPage>('web_sitemap_page', {
      p_kind: kind,
      p_limit: Math.min(PAGE_SIZE, SITEMAP_CHUNK_SIZE - refs.length),
      p_offset: start + refs.length,
    })
    refs.push(
      ...result.items.map((item) => ({
        handle: item.handle,
        updatedAt: item.updatedAt ?? undefined,
        video: item.video,
      })),
    )
    if (result.items.length < PAGE_SIZE) break
  }

  return refs
}

export function fetchSitemapChunk(kind: SitemapKind, page: number): Promise<SitemapRef[]> {
  return cached(`${kind}:${page}`, () => loadChunk(kind, page))
}
