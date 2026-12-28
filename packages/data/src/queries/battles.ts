import { callRpc } from '../client'
import type {
  BattleDetail,
  EmceeOtherBattles,
  EventBattleSummary,
} from '../types/battle'
import type { BattleHit, BattleYear, YearBattle } from '../types/search'
import { extractYoutubeVideoId } from '@battlerapph/utils'

export async function fetchBattleBySlugOrId(
  slugOrId: string,
): Promise<BattleDetail | null> {
  return callRpc<BattleDetail | null>('web_battle_detail', { p_handle: slugOrId })
}

export async function fetchEventBattles(
  eventId: string,
): Promise<EventBattleSummary[]> {
  const battles = await callRpc<EventBattleSummary[] | null>('web_event_battles', {
    p_event_id: eventId,
  })
  return battles ?? []
}

export function mostViewedFirst<T extends Pick<EventBattleSummary, 'youtubeViews'>>(
  battles: readonly T[],
): T[] {
  return [...battles].sort((a, b) => (b.youtubeViews ?? 0) - (a.youtubeViews ?? 0))
}

export function totalYoutubeViews(
  battles: readonly Pick<EventBattleSummary, 'youtubeViews'>[],
): number {
  return battles.reduce((total, battle) => total + (battle.youtubeViews ?? 0), 0)
}

export function otherBattlesPerEmcee(emceeCount: number): number {
  return emceeCount > 2 ? 3 : 6
}

export async function fetchBattleEmceeBattles(
  battleId: string,
  limit: number,
): Promise<EmceeOtherBattles[]> {
  const lists = await callRpc<EmceeOtherBattles[] | null>('web_battle_emcee_battles', {
    p_battle_id: battleId,
    p_limit: limit,
  })
  return lists ?? []
}

export function resolveBattleYoutubeId(
  battle: Pick<BattleDetail, 'youtubeId'> & { youtubeVideoUrls?: string[] | null },
): string | null {
  if (battle.youtubeId) return battle.youtubeId
  const firstUrl = battle.youtubeVideoUrls?.[0]
  if (!firstUrl) return null
  return extractYoutubeVideoId(firstUrl)
}

export type BattlesSortOption = 'highest_viewed' | 'recent'

export type BattlesSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: BattlesSortOption
  leagueId?: string
  eventId?: string
  emceeId?: string
}

export type BattlesSearchResult = {
  hits: BattleHit[]
  totalHits: number
  limit: number
  offset: number
}

export async function fetchBattleYears(): Promise<BattleYear[]> {
  return callRpc<BattleYear[]>('web_battle_years')
}

export async function fetchYearBattles(year: number): Promise<YearBattle[]> {
  return callRpc<YearBattle[]>('web_year_battles', { p_year: year })
}

const DEFAULT_LIMIT = 24

export async function queryBattles(
  params: BattlesSearchParams = {},
): Promise<BattlesSearchResult> {
  return callRpc<BattlesSearchResult>('web_search_battles', {
    p_query: params.query?.trim() ?? '',
    p_sort: params.sortBy ?? 'highest_viewed',
    p_league_id: params.leagueId || null,
    p_event_id: params.eventId || null,
    p_emcee_id: params.emceeId || null,
    p_limit: params.limit ?? DEFAULT_LIMIT,
    p_offset: params.offset ?? 0,
  })
}

