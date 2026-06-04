import {
  getMeilisearchConfig,
  meilisearchIndexUid,
} from '#/config/meilisearch'
import type {
  MeilisearchBattleHit,
  MeilisearchEmceeHit,
  MeilisearchEventHit,
  MeilisearchLineHit,
  OmnisearchResults,
} from '#/services/meilisearch/types'

const EMCEES_LIMIT = 4
const BATTLES_LIMIT = 4
/** User-facing minimum for events section */
const EVENTS_LIMIT = 3
const VERSES_LIMIT = 8

type MultiSearchResult<T> = {
  indexUid: string
  hits: T[]
  estimatedTotalHits?: number
}

type MultiSearchResponse = {
  results: MultiSearchResult<unknown>[]
}

export class OmnisearchError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'OmnisearchError'
  }
}

export async function queryOmnisearch(query: string): Promise<OmnisearchResults> {
  const { host, apiKey, environment, isConfigured } = getMeilisearchConfig()

  if (!isConfigured) {
    throw new OmnisearchError(
      'Search is not configured. Set VITE_MEILISEARCH_HOST and VITE_MEILISEARCH_API_KEY.',
    )
  }

  const q = query.trim()
  if (!q) {
    return { emcees: [], battles: [], events: [], verses: [] }
  }

  const indexes = {
    emcees: meilisearchIndexUid(environment, 'emcees'),
    battles: meilisearchIndexUid(environment, 'battles'),
    events: meilisearchIndexUid(environment, 'events'),
    lines: meilisearchIndexUid(environment, 'lines'),
  }

  const response = await fetch(`${host}/multi-search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      queries: [
        { indexUid: indexes.emcees, q, limit: EMCEES_LIMIT },
        { indexUid: indexes.battles, q, limit: BATTLES_LIMIT },
        { indexUid: indexes.events, q, limit: EVENTS_LIMIT },
        {
          indexUid: indexes.lines,
          q,
          limit: VERSES_LIMIT,
          attributesToHighlight: ['text'],
          highlightPreTag: '',
          highlightPostTag: '',
        },
      ],
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new OmnisearchError(
      detail || `Search failed (${response.status})`,
    )
  }

  const data = (await response.json()) as MultiSearchResponse
  const byUid = new Map(data.results.map((r) => [r.indexUid, r.hits]))

  return {
    emcees: (byUid.get(indexes.emcees) ?? []) as MeilisearchEmceeHit[],
    battles: (byUid.get(indexes.battles) ?? []) as MeilisearchBattleHit[],
    events: (byUid.get(indexes.events) ?? []) as MeilisearchEventHit[],
    verses: (byUid.get(indexes.lines) ?? []) as MeilisearchLineHit[],
  }
}

export function emceeDisplayName(hit: MeilisearchEmceeHit): string {
  return hit.alias
}

export function emceePath(hit: MeilisearchEmceeHit): string {
  return `/emcees/${hit.slug ?? hit._id}`
}

export function battlePath(hit: MeilisearchBattleHit): string {
  return `/battles/${hit.slug ?? hit._id}`
}

export function eventPath(hit: MeilisearchEventHit): string {
  return `/events/${hit.slug ?? hit._id}`
}

export function versePath(hit: MeilisearchLineHit): string {
  const battle = hit.battleSlug ?? hit.battleId
  return `/battles/${battle}?t=${hit.timestamp}`
}

export function formatViews(views?: number): string {
  if (!views || views <= 0) return '0 views'
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1)}M views`
  }
  if (views >= 1_000) {
    return `${Math.round(views / 1_000)}K views`
  }
  return `${views.toLocaleString()} views`
}

export function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
