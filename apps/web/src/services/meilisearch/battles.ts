import { getMeilisearchConfig, meilisearchIndexUid } from '#/config/meilisearch'
import { meilisearchRequest } from '#/services/meilisearch/client'
import type { MeilisearchBattleHit } from '#/services/meilisearch/types'

export type BattlesSortOption = 'highest_viewed' | 'recent'

export type BattlesSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: BattlesSortOption
  leagueId?: string
  eventId?: string
}

export type BattlesSearchResult = {
  hits: MeilisearchBattleHit[]
  totalHits: number
  limit: number
  offset: number
}

type BattlesSearchResponse = {
  hits: MeilisearchBattleHit[]
  estimatedTotalHits?: number
  totalHits?: number
  limit: number
  offset: number
}

const DEFAULT_LIMIT = 24

function buildFilter(leagueId?: string, eventId?: string): string | undefined {
  const parts: string[] = []
  if (leagueId) parts.push(`leagueId = "${leagueId}"`)
  if (eventId) parts.push(`eventId = "${eventId}"`)
  if (parts.length === 0) return undefined
  return parts.join(' AND ')
}

function sortField(sortBy: BattlesSortOption): string {
  return sortBy === 'recent' ? 'updatedAt:desc' : 'youtubeViews:desc'
}

export async function queryBattles(
  params: BattlesSearchParams = {},
): Promise<BattlesSearchResult> {
  const limit = params.limit ?? DEFAULT_LIMIT
  const offset = params.offset ?? 0
  const sortBy = params.sortBy ?? 'highest_viewed'
  const filter = buildFilter(params.leagueId, params.eventId)

  const { environment } = getMeilisearchConfig()
  const indexUid = meilisearchIndexUid(environment, 'battles')

  const data = await meilisearchRequest<BattlesSearchResponse>(
    `/indexes/${indexUid}/search`,
    {
      q: params.query?.trim() ?? '',
      limit,
      offset,
      sort: [sortField(sortBy)],
      ...(filter ? { filter } : {}),
    },
  )

  return {
    hits: data.hits,
    totalHits: data.totalHits ?? data.estimatedTotalHits ?? data.hits.length,
    limit: data.limit,
    offset: data.offset,
  }
}

export function battleYoutubeThumbnail(youtubeId?: string | null): string | undefined {
  if (!youtubeId) return undefined
  return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
}

export function formatBattleDate(updatedAt?: string | null): string {
  if (!updatedAt) return '-'
  const date = new Date(updatedAt)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toISOString().slice(0, 10)
}

const BATTLE_TYPE_LABELS: Record<string, string> = {
  ONE_VS_ONE: '1v1',
  TWO_VS_TWO: '2v2',
  THREE_VS_THREE: '3v3',
  FIVE_VS_FIVE: '5v5',
  ROYAL_RUMBLE: 'Royal Rumble',
}

export function battleFormatLabel(type?: string | null): string {
  if (!type) return '1v1'
  if (BATTLE_TYPE_LABELS[type]) return BATTLE_TYPE_LABELS[type]

  const normalized = type.toLowerCase().replace(/_/g, '')
  if (normalized.includes('onevsone') || normalized === '1v1') return '1v1'
  if (normalized.includes('twovstwo') || normalized.includes('2v2') || normalized.includes('2on2')) {
    return '2v2'
  }
  if (normalized.includes('threevsthree') || normalized.includes('3v3')) return '3v3'
  if (normalized.includes('fivevsfive') || normalized.includes('5v5')) return '5v5'
  if (normalized.includes('rumble')) return 'Royal Rumble'

  return type.replace(/_/g, ' ')
}
