import { GET_EMCEE_IMAGES } from '#/services/graphql/queries/emcees'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

export type EmceeImageMap = Record<string, string>

type ImageNode = { _id: string; imageSource?: string | null }

type ImageConnection = {
  pageInfo: { totalPages: number }
  edges: Array<{ node: ImageNode | null }>
} | null

const PAGE_SIZE = 500
const MAX_PAGES = 10
const CACHE_TTL_MS = 10 * 60 * 1000

let cache: { value: EmceeImageMap; fetchedAt: number } | null = null
let inFlight: Promise<EmceeImageMap> | null = null

export async function fetchEmceeImageMap(): Promise<EmceeImageMap> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.value
  }

  if (inFlight) return inFlight

  inFlight = loadEmceeImageMap()
    .then((value) => {
      cache = { value, fetchedAt: Date.now() }
      return value
    })
    .finally(() => {
      inFlight = null
    })

  return inFlight
}

async function loadEmceeImageMap(): Promise<EmceeImageMap> {
  const map: EmceeImageMap = {}
  let page = 1
  let totalPages = 1

  while (page <= totalPages && page <= MAX_PAGES) {
    const data = await fetchGraphQL<
      { emcees: ImageConnection },
      { filters: Record<string, unknown> }
    >(GET_EMCEE_IMAGES, { filters: { limit: PAGE_SIZE, page } })

    const connection = data.emcees
    if (!connection) break

    for (const edge of connection.edges ?? []) {
      const node = edge.node
      if (!node?.imageSource) continue
      map[node._id] = node.imageSource
    }

    totalPages = connection.pageInfo.totalPages
    page += 1
  }

  return map
}
