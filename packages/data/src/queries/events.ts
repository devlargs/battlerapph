import { callRpc } from '../client'
import type { EventDetail, EventNeighbours } from '../types/event'
import type { EventHit, EventYear } from '../types/search'

export async function fetchEventBySlugOrId(
  slugOrId: string,
): Promise<EventDetail | null> {
  return callRpc<EventDetail | null>('web_event_detail', { p_handle: slugOrId })
}

export async function fetchEventNeighbours(eventId: string): Promise<EventNeighbours> {
  const neighbours = await callRpc<EventNeighbours | null>('web_event_neighbours', {
    p_event_id: eventId,
  })
  return neighbours ?? { previous: null, next: null }
}

export function resolveEventImage(
  event: Pick<EventDetail, 'image' | 'imageSource'>,
): string | null {
  const url = event.image?.trim() || event.imageSource?.trim()
  return url || null
}

export type EventsSortOption = 'date_desc' | 'date_asc' | 'views_desc' | 'name_asc' | 'name_desc'

export type EventsSearchParams = {
  query?: string
  limit?: number
  offset?: number
  sortBy?: EventsSortOption
  leagueId?: string
  locationId?: string
  year?: number
}

export type EventsSearchResult = {
  hits: EventHit[]
  totalHits: number
  limit: number
  offset: number
}

export async function fetchEventYears(leagueId?: string): Promise<EventYear[]> {
  const params = leagueId ? { p_league_id: leagueId } : undefined
  return (await callRpc<EventYear[] | null>('web_event_years', params)) ?? []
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
    ...(params.year ? { p_year: params.year } : {}),
  })
}

