import { callRpc } from '../client'
import type { EmceeBattle, EmceeBattleEmcee, EmceeDetail } from '../types/emcee'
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

/**
 * The emcees on the other side of a battle from `emceeId`, in the battle's
 * emcee order. One-on-one: the other emcee. Royal Rumble: everyone else.
 * Team battles: sides come from the recorded result (the non-winners when
 * the emcee won, the winners when they lost). Returns `null` when the sides
 * are not known (a team battle with no recorded result).
 */
export function emceeBattleOpponents(
  battle: Pick<EmceeBattle, 'emcees' | 'winners' | 'type'>,
  emceeId: string,
): EmceeBattleEmcee[] | null {
  const others = battle.emcees.filter((entry) => entry._id !== emceeId)
  if (others.length <= 1 || battle.type === 'ROYAL_RUMBLE') return others
  const outcome = emceeBattleOutcome(battle, emceeId)
  if (!outcome) return null
  const winnerIds = new Set((battle.winners ?? []).map((winner) => winner._id))
  const opponents = others.filter((entry) =>
    outcome === 'won' ? !winnerIds.has(entry._id) : winnerIds.has(entry._id),
  )
  return opponents.length > 0 ? opponents : null
}

/** "A", "A & B", "A, B & C". */
export function formatOpponentAliases(
  opponents: Pick<EmceeBattleEmcee, 'alias'>[],
): string {
  const aliases = opponents.map((entry) => entry.alias)
  if (aliases.length <= 1) return aliases[0] ?? ''
  return `${aliases.slice(0, -1).join(', ')} & ${aliases[aliases.length - 1]}`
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
