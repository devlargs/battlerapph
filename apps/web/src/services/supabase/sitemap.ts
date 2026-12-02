import { callRpc } from '#/services/supabase/client'

export type SitemapRef = {
  handle: string
  updatedAt?: string
}

export type SitemapRefs = {
  battles: SitemapRef[]
  emcees: SitemapRef[]
  events: SitemapRef[]
  locations: SitemapRef[]
}

type SitemapKind = keyof SitemapRefs

type SitemapPage = {
  items: SitemapRef[]
  totalCount: number
}

const PAGE_SIZE = 1000
const MAX_PAGES = 20
const CACHE_TTL_MS = 60 * 60 * 1000

let cache: { value: SitemapRefs; fetchedAt: number } | null = null

async function fetchAll(kind: SitemapKind): Promise<SitemapRef[]> {
  const refs: SitemapRef[] = []

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await callRpc<SitemapPage>('web_sitemap_page', {
      p_kind: kind,
      p_limit: PAGE_SIZE,
      p_offset: page * PAGE_SIZE,
    })
    refs.push(
      ...result.items.map((item) => ({
        handle: item.handle,
        updatedAt: item.updatedAt ?? undefined,
      })),
    )
    if (refs.length >= result.totalCount || result.items.length < PAGE_SIZE) break
  }

  return refs
}

export async function fetchSitemapRefs(): Promise<SitemapRefs> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.value
  }

  const [battles, emcees, events, locations] = await Promise.all([
    fetchAll('battles'),
    fetchAll('emcees'),
    fetchAll('events'),
    fetchAll('locations'),
  ])

  const value = { battles, emcees, events, locations }
  cache = { value, fetchedAt: Date.now() }

  return value
}
