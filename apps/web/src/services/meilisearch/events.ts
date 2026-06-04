import { getMeilisearchConfig, meilisearchIndexUid } from '#/config/meilisearch'
import { meilisearchRequest } from '#/services/meilisearch/client'
import type { MeilisearchEventHit } from '#/services/meilisearch/types'

export type EventsSortOption = 'date_desc' | 'date_asc' | 'name_asc' | 'name_desc'

export type EventsSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: EventsSortOption
  leagueId?: string
}

export type EventsSearchResult = {
  hits: MeilisearchEventHit[]
  totalHits: number
  limit: number
  offset: number
}

type EventsSearchResponse = {
  hits: MeilisearchEventHit[]
  estimatedTotalHits?: number
  totalHits?: number
  limit: number
  offset: number
}

const DEFAULT_LIMIT = 24

function sortField(sortBy: EventsSortOption): string {
  switch (sortBy) {
    case 'date_asc':
      return 'date:asc'
    case 'name_asc':
      return 'name:asc'
    case 'name_desc':
      return 'name:desc'
    case 'date_desc':
    default:
      return 'date:desc'
  }
}

export async function queryEvents(
  params: EventsSearchParams = {},
): Promise<EventsSearchResult> {
  const limit = params.limit ?? DEFAULT_LIMIT
  const offset = params.offset ?? 0
  const sortBy = params.sortBy ?? 'date_desc'

  const { environment } = getMeilisearchConfig()
  const indexUid = meilisearchIndexUid(environment, 'events')

  const body: Record<string, unknown> = {
    q: params.query?.trim() ?? '',
    limit,
    offset,
    sort: [sortField(sortBy)],
  }

  if (params.leagueId) {
    body.filter = `leagueId = "${params.leagueId}"`
  }

  const data = await meilisearchRequest<EventsSearchResponse>(
    `/indexes/${indexUid}/search`,
    body,
  )

  return {
    hits: data.hits,
    totalHits: data.totalHits ?? data.estimatedTotalHits ?? data.hits.length,
    limit: data.limit,
    offset: data.offset,
  }
}

export function formatEventDate(date?: string | null): string {
  if (!date) return '—'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toISOString().slice(0, 10)
}
