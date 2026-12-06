import { callRpc } from '#/services/supabase/client'
import type {
  BattleHit,
  EmceeHit,
  EventHit,
  LineHit,
  OmnisearchResults,
} from '#/services/supabase/types/search'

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

export function emceeDisplayName(hit: EmceeHit): string {
  return hit.alias
}

export function emceePath(hit: EmceeHit): string {
  return `/emcees/${hit.slug ?? hit._id}`
}

export function battlePath(hit: BattleHit): string {
  return `/battles/${hit.slug ?? hit._id}`
}

export function eventPath(hit: EventHit): string {
  return `/events/${hit.slug ?? hit._id}`
}

export function versePath(hit: LineHit): string {
  const battle = hit.battleSlug ?? hit.battleId
  return `/battles/${battle}?t=${hit.timestamp}`
}

