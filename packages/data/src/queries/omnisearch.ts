import { callRpc } from '../client'
import type {
  BattleHit,
  EmceeHit,
  EventHit,
  LineHit,
  OmnisearchResults,
  VerseLinesCursor,
  VerseLinesPage,
} from '../types/search'

export const VERSE_LINES_PAGE_SIZE = 20

const EMPTY_VERSE_LINES: VerseLinesPage = {
  hits: [],
  nextCursor: null,
  totalLines: null,
  totalBattles: null,
}

const EMPTY_RESULTS: OmnisearchResults = {
  emcees: [],
  battles: [],
  events: [],
  verses: [],
}

export async function queryOmnisearch(query: string): Promise<OmnisearchResults> {
  const q = query.trim()
  if (!q) return EMPTY_RESULTS
  return callRpc<OmnisearchResults>('web_omnisearch', { p_query: q })
}

export async function queryVerseLines(
  query: string,
  cursor: VerseLinesCursor | null = null,
): Promise<VerseLinesPage> {
  const q = query.trim()
  if (q.length < 2) return EMPTY_VERSE_LINES
  return callRpc<VerseLinesPage>('web_search_verse_lines', {
    p_query: q,
    p_after_battle_id: cursor?.battleId ?? null,
    p_after_line_id: cursor?.lineId ?? null,
    p_limit: VERSE_LINES_PAGE_SIZE,
  })
}

export function emceeDisplayName(hit: EmceeHit): string {
  return hit.alias
}

export function emceePath(hit: { _id: string; slug?: string | null }): string {
  return `/emcees/${hit.slug ?? hit._id}`
}

export function battlePath(hit: BattleHit): string {
  return `/battles/${hit.slug ?? hit._id}`
}

export function eventPath(hit: EventHit): string {
  return `/events/${hit.slug ?? hit._id}`
}

export function versePath(
  hit: Pick<LineHit, 'battleId' | 'battleSlug' | 'timestamp'>,
): string {
  const battle = hit.battleSlug ?? hit.battleId
  return `/battles/${battle}/watch?t=${hit.timestamp}`
}

