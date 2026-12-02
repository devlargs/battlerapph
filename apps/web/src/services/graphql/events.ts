import {
  GET_EVENT_BY_ID,
  GET_EVENT_BY_SLUG,
} from '#/services/graphql/queries/events'
import type { EventDetail } from '#/services/graphql/types/event'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

function isEventId(value: string): boolean {
  return value.startsWith('evt_')
}

export async function fetchEventBySlugOrId(
  slugOrId: string,
): Promise<EventDetail | null> {
  if (isEventId(slugOrId)) {
    const data = await fetchGraphQL<{ event: EventDetail }, { id: string }>(
      GET_EVENT_BY_ID,
      { id: slugOrId },
    )
    return data.event ?? null
  }

  const data = await fetchGraphQL<
    { getEventBySlug: EventDetail },
    { slug: string }
  >(GET_EVENT_BY_SLUG, { slug: slugOrId })

  return data.getEventBySlug ?? null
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
