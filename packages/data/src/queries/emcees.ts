import { BATTLE_TYPES, battleTypeLabel } from '@battlerapph/utils'
import { callRpc } from '../client'
import type { EmceeBattle, EmceeBattleEmcee, EmceeDetail, EmceeEvent } from '../types/emcee'
import type { EmceeHit, EmceeLetter } from '../types/search'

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

export const EMCEE_LATEST_EVENTS_LIMIT = 5

/** The emcee's latest events that have a date and a venue, newest first. */
export async function fetchEmceeLatestEvents(
  emceeId: string,
  limit: number = EMCEE_LATEST_EVENTS_LIMIT,
): Promise<EmceeEvent[]> {
  const events = await callRpc<EmceeEvent[] | null>('web_emcee_latest_events', {
    p_emcee_id: emceeId,
    p_limit: limit,
  })
  return events ?? []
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

const EVERY_OTHER_EMCEE_TYPES = new Set(['ONE_VS_ONE_VS_ONE', 'ROYAL_RUMBLE'])

/**
 * The emcees on the other side of a battle from `emceeId`, in the battle's
 * emcee order. One-on-one: the other emcee. 1v1v1 and Royal Rumble:
 * everyone else.
 * Team battles: sides come from the recorded result (the non-winners when
 * the emcee won, the winners when they lost). Returns `null` when the sides
 * are not known (a team battle with no recorded result).
 */
export function emceeBattleOpponents(
  battle: Pick<EmceeBattle, 'emcees' | 'winners' | 'type'>,
  emceeId: string,
): EmceeBattleEmcee[] | null {
  const others = battle.emcees.filter((entry) => entry._id !== emceeId)
  if (others.length <= 1 || EVERY_OTHER_EMCEE_TYPES.has(battle.type ?? '')) return others
  const outcome = emceeBattleOutcome(battle, emceeId)
  if (!outcome) return null
  const winnerIds = new Set((battle.winners ?? []).map((winner) => winner._id))
  const opponents = others.filter((entry) =>
    outcome === 'won' ? !winnerIds.has(entry._id) : winnerIds.has(entry._id),
  )
  return opponents.length > 0 ? opponents : null
}

export type FacedOpponent = { emcee: EmceeBattleEmcee; battles: number }

export const MOST_FACED_LIMIT = 6

/**
 * The emcees faced most often: most battles, then most one-on-ones (so a
 * Royal Rumble does not crowd out real match-ups), then the latest battle,
 * then alias. Battles whose sides are not known are left out.
 */
export function emceeMostFaced(
  battles: Pick<EmceeBattle, 'emcees' | 'winners' | 'type' | 'event'>[],
  emceeId: string,
  limit: number = MOST_FACED_LIMIT,
): FacedOpponent[] {
  const faced = new Map<string, FacedOpponent & { oneOnOnes: number; latest: number }>()
  for (const battle of battles) {
    const opponents = emceeBattleOpponents(battle, emceeId) ?? []
    const date = Date.parse(battle.event.date) || 0
    for (const emcee of opponents) {
      const entry = faced.get(emcee._id) ?? { emcee, battles: 0, oneOnOnes: 0, latest: 0 }
      entry.battles += 1
      if (opponents.length === 1) entry.oneOnOnes += 1
      entry.latest = Math.max(entry.latest, date)
      faced.set(emcee._id, entry)
    }
  }
  return [...faced.values()]
    .sort(
      (a, b) =>
        b.battles - a.battles ||
        b.oneOnOnes - a.oneOnOnes ||
        b.latest - a.latest ||
        a.emcee.alias.localeCompare(b.emcee.alias),
    )
    .slice(0, limit)
    .map(({ emcee, battles: count }) => ({ emcee, battles: count }))
}

export type EmceeRecord = {
  wins: number
  losses: number
  total: number
  winRate: number
}

export type EmceeFormatRecord = EmceeRecord & {
  type: string
  label: string
}

export type EmceeFormatRecords = {
  overall: EmceeRecord
  formats: EmceeFormatRecord[]
}

export const UNKNOWN_LEAGUE_ID = 'unknown'

export function emceeBattleLeagueId(battle: Pick<EmceeBattle, 'event'>): string {
  return battle.event.league?._id ?? UNKNOWN_LEAGUE_ID
}

function emptyRecord(): EmceeRecord {
  return { wins: 0, losses: 0, total: 0, winRate: 0 }
}

function addOutcome(record: EmceeRecord, outcome: EmceeBattleOutcome): void {
  if (outcome === 'won') record.wins += 1
  else record.losses += 1
  record.total += 1
  record.winRate = Math.round((record.wins * 100) / record.total)
}

function formatOrder(type: string): number {
  const index = (BATTLE_TYPES as readonly string[]).indexOf(type)
  return index === -1 ? BATTLE_TYPES.length : index
}

/**
 * The emcee's record overall and per battle format, counting only battles
 * that are not promos and have a recorded winner (the same rules as the
 * database's battle records). `leagueId` limits every record to one league.
 */
export function emceeFormatRecords(
  battles: Pick<EmceeBattle, 'type' | 'promo' | 'winners' | 'event'>[],
  emceeId: string,
  leagueId?: string | null,
): EmceeFormatRecords {
  const overall = emptyRecord()
  const byType = new Map<string, EmceeRecord>()
  for (const battle of battles) {
    if (battle.promo) continue
    if (leagueId && emceeBattleLeagueId(battle) !== leagueId) continue
    const outcome = emceeBattleOutcome(battle, emceeId)
    if (!outcome) continue
    const type = emceeBattleFormatType(battle)
    const record = byType.get(type) ?? emptyRecord()
    byType.set(type, record)
    addOutcome(record, outcome)
    addOutcome(overall, outcome)
  }
  const formats = [...byType.entries()]
    .map(([type, record]) => ({ type, label: battleTypeLabel(type), ...record }))
    .sort((a, b) => formatOrder(a.type) - formatOrder(b.type) || a.label.localeCompare(b.label))
  return { overall, formats }
}

export type EmceeBattleFormat = { type: string; label: string }

/** A battle's format type; a battle without one counts as a 1v1. */
export function emceeBattleFormatType(battle: Pick<EmceeBattle, 'type'>): string {
  return battle.type || 'ONE_VS_ONE'
}

/**
 * The formats the emcee battled in (promos included), once each, in the
 * same order as the records by format: 1v1, 2v2, 3v3, 5v5, Royal Rumble.
 */
export function emceeBattleFormats(
  battles: Pick<EmceeBattle, 'type'>[],
): EmceeBattleFormat[] {
  const types = new Set(battles.map(emceeBattleFormatType))
  return [...types]
    .map((type) => ({ type, label: battleTypeLabel(type) }))
    .sort((a, b) => formatOrder(a.type) - formatOrder(b.type) || a.label.localeCompare(b.label))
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

/** The small square copy for faces, or the picture itself when there is none. */
export function resolveEmceeFace(
  emcee: Pick<EmceeDetail, 'image' | 'imageSource'> & { faceImage?: string | null },
): string | null {
  return emcee.faceImage || resolveEmceeImage(emcee)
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

export type EmceesSortOption = 'alias_asc' | 'alias_desc' | 'views_desc'

export type EmceesSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: EmceesSortOption
  letter?: string
  leagueId?: string
  withPicture?: boolean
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
    ...(params.letter ? { p_letter: params.letter } : {}),
    ...(params.leagueId ? { p_league_id: params.leagueId } : {}),
    ...(params.withPicture ? { p_with_picture: true } : {}),
  })
}

export type EmceeTile = Pick<EmceeHit, '_id' | 'alias' | 'slug' | 'imageSource' | 'cardImage'>

/** The most viewed emcees that have a picture, with only what a picture tile needs. */
export async function fetchMostViewedEmcees(limit: number): Promise<EmceeTile[]> {
  const { hits } = await queryEmcees({ sortBy: 'views_desc', limit, withPicture: true })
  return hits.map(({ _id, alias, slug, imageSource, cardImage }) => ({
    _id,
    alias,
    slug,
    imageSource,
    cardImage,
  }))
}

export async function fetchEmceeLetters(): Promise<EmceeLetter[]> {
  return (await callRpc<EmceeLetter[] | null>('web_emcee_letters')) ?? []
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
