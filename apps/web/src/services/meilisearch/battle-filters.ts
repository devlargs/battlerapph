import { getMeilisearchConfig, meilisearchIndexUid } from '#/config/meilisearch'
import { meilisearchRequest } from '#/services/meilisearch/client'
import type {
  MeilisearchEventFilterHit,
  MeilisearchLeagueHit,
} from '#/services/meilisearch/types'

const FILTER_LIST_LIMIT = 500

type IndexSearchResponse<T> = {
  hits: T[]
}

export async function queryLeaguesForFilter(): Promise<MeilisearchLeagueHit[]> {
  const { environment } = getMeilisearchConfig()
  const indexUid = meilisearchIndexUid(environment, 'leagues')

  const data = await meilisearchRequest<IndexSearchResponse<MeilisearchLeagueHit>>(
    `/indexes/${indexUid}/search`,
    { q: '', limit: FILTER_LIST_LIMIT, sort: ['name:asc'] },
  )

  return data.hits
}

export async function queryEventsForFilter(
  leagueId?: string,
): Promise<MeilisearchEventFilterHit[]> {
  const { environment } = getMeilisearchConfig()
  const indexUid = meilisearchIndexUid(environment, 'events')

  const body: Record<string, unknown> = {
    q: '',
    limit: FILTER_LIST_LIMIT,
    sort: ['name:asc'],
  }

  if (leagueId) {
    body.filter = `leagueId = "${leagueId}"`
  }

  const data = await meilisearchRequest<
    IndexSearchResponse<MeilisearchEventFilterHit>
  >(`/indexes/${indexUid}/search`, body)

  return data.hits
}
