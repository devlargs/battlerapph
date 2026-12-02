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

export function formatViews(views?: number): string {
  if (!views || views <= 0) return '0 views'
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1)}M views`
  }
  if (views >= 1_000) {
    return `${Math.round(views / 1_000)}K views`
  }
  return `${views.toLocaleString()} views`
}

export function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
