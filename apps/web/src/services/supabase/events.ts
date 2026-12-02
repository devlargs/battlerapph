import { callRpc } from '#/services/supabase/client'
import type { EventDetail } from '#/services/supabase/types/event'
import type { EventHit } from '#/services/supabase/types/search'

export async function fetchEventBySlugOrId(
  slugOrId: string,
): Promise<EventDetail | null> {
  return callRpc<EventDetail | null>('web_event_detail', { p_handle: slugOrId })
}

export function resolveEventImage(
  event: Pick<EventDetail, 'image' | 'imageSource'>,
): string | null {
  const url = event.image?.trim() || event.imageSource?.trim()
  return url || null
}

export function formatEventDetailDate(date: string): string {
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return '-'
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export type EventsSortOption = 'date_desc' | 'date_asc' | 'name_asc' | 'name_desc'

export type EventsSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: EventsSortOption
  leagueId?: string
  locationId?: string
}

export type EventsSearchResult = {
  hits: EventHit[]
  totalHits: number
  limit: number
  offset: number
}

const DEFAULT_LIMIT = 24

export async function queryEvents(
  params: EventsSearchParams = {},
): Promise<EventsSearchResult> {
  return callRpc<EventsSearchResult>('web_search_events', {
    p_query: params.query?.trim() ?? '',
    p_sort: params.sortBy ?? 'date_desc',
    p_league_id: params.leagueId || null,
    p_location_id: params.locationId || null,
    p_limit: params.limit ?? DEFAULT_LIMIT,
    p_offset: params.offset ?? 0,
  })
}

export function formatEventDate(date?: string | null): string {
  if (!date) return '-'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return '-'
  return parsed.toISOString().slice(0, 10)
}
