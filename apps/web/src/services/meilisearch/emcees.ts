import { getMeilisearchConfig, meilisearchIndexUid } from '#/config/meilisearch'
import { meilisearchRequest } from '#/services/meilisearch/client'
import type { MeilisearchEmceeHit } from '#/services/meilisearch/types'

export type EmceesSortOption = 'alias_asc' | 'alias_desc'

export type EmceesSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: EmceesSortOption
}

export type EmceesSearchResult = {
  hits: MeilisearchEmceeHit[]
  totalHits: number
  limit: number
  offset: number
}

type EmceesSearchResponse = {
  hits: MeilisearchEmceeHit[]
  estimatedTotalHits?: number
  totalHits?: number
  limit: number
  offset: number
}

const DEFAULT_LIMIT = 24

export async function queryEmcees(
  params: EmceesSearchParams = {},
): Promise<EmceesSearchResult> {
  const limit = params.limit ?? DEFAULT_LIMIT
  const offset = params.offset ?? 0
  const sortBy = params.sortBy ?? 'alias_asc'

  const { environment } = getMeilisearchConfig()
  const indexUid = meilisearchIndexUid(environment, 'emcees')

  const data = await meilisearchRequest<EmceesSearchResponse>(
    `/indexes/${indexUid}/search`,
    {
      q: params.query?.trim() ?? '',
      limit,
      offset,
      sort: [sortBy === 'alias_desc' ? 'alias:desc' : 'alias:asc'],
    },
  )

  return {
    hits: data.hits,
    totalHits: data.totalHits ?? data.estimatedTotalHits ?? data.hits.length,
    limit: data.limit,
    offset: data.offset,
  }
}
