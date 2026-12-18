import { callRpc } from '../client'
import type { EmceeBattle, EmceeDetail } from '../types/emcee'
import type { EmceeHit } from '../types/search'

export async function fetchEmceeBySlugOrId(
  slugOrId: string,
): Promise<EmceeDetail | null> {
  return callRpc<EmceeDetail | null>('web_emcee_detail', { p_handle: slugOrId })
}

export async function fetchEmceeBattles(emceeId: string): Promise<EmceeBattle[]> {
  const battles = await callRpc<EmceeBattle[] | null>('web_emcee_battles', {
    p_emcee_id: emceeId,
  })
  return battles ?? []
}

export type EmceeBattleOutcome = 'won' | 'lost'

export function emceeBattleOutcome(
  battle: Pick<EmceeBattle, 'winners'>,
  emceeId: string,
): EmceeBattleOutcome | null {
  const winners = battle.winners ?? []
  if (winners.length === 0) return null
  return winners.some((winner) => winner._id === emceeId) ? 'won' : 'lost'
}

export function resolveEmceeImage(
  emcee: Pick<EmceeDetail, 'image' | 'imageSource'>,
): string | null {
  const url = emcee.image?.trim() || emcee.imageSource?.trim()
  return url || null
}

export function formatEmceeLocation(
  hometown?: EmceeDetail['hometown'],
): string | null {
  if (!hometown?.length) return null
  const primary = hometown[0]
  if (primary.city) {
    return `${primary.city}, ${primary.province}`
  }
  return primary.province
}

export type EmceesSortOption = 'alias_asc' | 'alias_desc'

export type EmceesSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: EmceesSortOption
}

export type EmceesSearchResult = {
  hits: EmceeHit[]
  totalHits: number
  limit: number
  offset: number
}

const DEFAULT_LIMIT = 24

export async function queryEmcees(
  params: EmceesSearchParams = {},
): Promise<EmceesSearchResult> {
  return callRpc<EmceesSearchResult>('web_search_emcees', {
    p_query: params.query?.trim() ?? '',
    p_sort: params.sortBy ?? 'alias_asc',
    p_limit: params.limit ?? DEFAULT_LIMIT,
    p_offset: params.offset ?? 0,
  })
}

export const RANDOM_EMCEE_NAMES_LIMIT = 24

export async function queryRandomEmceeNames(
  limit: number = RANDOM_EMCEE_NAMES_LIMIT,
): Promise<string[]> {
  const names = await callRpc<string[] | null>('web_random_emcees', {
    p_limit: limit,
  })
  return names ?? []
}
