import {
  GET_SITEMAP_BATTLES,
  GET_SITEMAP_EMCEES,
  GET_SITEMAP_EVENTS,
  GET_SITEMAP_LOCATIONS,
} from '#/services/graphql/queries/sitemap'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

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

type ConnectionNode = {
  _id: string
  slug?: string | null
  updatedAt?: string | null
}

type Connection = {
  pageInfo: { totalCount: number; totalPages: number; currentPage: number }
  edges: Array<{ node: ConnectionNode | null }>
} | null

const PAGE_SIZE = 500
const MAX_PAGES = 20
const CACHE_TTL_MS = 60 * 60 * 1000

let cache: { value: SitemapRefs; fetchedAt: number } | null = null

async function fetchConnection(
  query: string,
  key: string,
  sortBy?: string,
): Promise<SitemapRef[]> {
  const refs: SitemapRef[] = []
  let page = 1
  let totalPages = 1

  while (page <= totalPages && page <= MAX_PAGES) {
    const filters: Record<string, unknown> = { limit: PAGE_SIZE, page }
    if (sortBy) {
      filters.sortBy = sortBy
      filters.sortOrder = 'desc'
    }

    const data = await fetchGraphQL<
      Record<string, Connection>,
      { filters: Record<string, unknown> }
    >(query, { filters })

    const connection = data[key]
    if (!connection) break

    for (const edge of connection.edges ?? []) {
      const node = edge.node
      if (!node) continue
      refs.push({
        handle: node.slug ?? node._id,
        updatedAt: node.updatedAt ?? undefined,
      })
    }

    totalPages = connection.pageInfo.totalPages
    page += 1
  }

  return refs
}

export async function fetchSitemapRefs(): Promise<SitemapRefs> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.value
  }

  const battles = await fetchConnection(
    GET_SITEMAP_BATTLES,
    'battles',
    'updatedAt',
  )
  const emcees = await fetchConnection(GET_SITEMAP_EMCEES, 'emcees', 'updatedAt')
  const events = await fetchConnection(GET_SITEMAP_EVENTS, 'events', 'updatedAt')
  const locations = await fetchConnection(GET_SITEMAP_LOCATIONS, 'locations')

  const value = { battles, emcees, events, locations }
  cache = { value, fetchedAt: Date.now() }

  return value
}
