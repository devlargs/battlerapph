import { createFileRoute, notFound } from '@tanstack/react-router'
import EventDetail from '#/components/EventDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { truncate } from '#/lib/seo/text'
import { eventBattlesQueryOptions } from '#/services/query-options/battles'
import { eventDetailQueryOptions } from '#/services/query-options/events'
import { isMissingRecordError } from '#/utils/fetchGraphQL'

export const Route = createFileRoute('/_app/events/$eventId')({
  loader: async ({ context, params }) => {
    const event = await context.queryClient
      .ensureQueryData(eventDetailQueryOptions(params.eventId))
      .catch((error: unknown) => {
        if (isMissingRecordError(error)) return null
        throw error
      })

    if (!event) throw notFound()

    await context.queryClient
      .ensureQueryData(eventBattlesQueryOptions(event._id))
      .catch(() => undefined)

    const slug = event.slug ?? event._id
    const year = event.date ? new Date(event.date).getFullYear() : undefined
    const league = event.league?.name
    const place = event.location?.name

    return {
      seo: {
        title: truncate(
          `${event.name}${year ? ` (${year})` : ''} — Battles & Lyrics`,
          70,
        ),
        description: truncate(
          `Every battle from ${event.name}${league ? `, a ${league} event` : ''}${place ? ` at ${place}` : ''}${year ? `, ${year}` : ''}. Full transcripts and lyrics on Battle Rap PH.`,
          170,
        ),
        canonicalPath: `/events/${slug}`,
        imageUrl: event.imageSource ?? event.image ?? undefined,
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}
    return seoHead(loaderData.seo, siteUrl())
  },
  component: EventDetailPage,
})

function EventDetailPage() {
  const { eventId } = Route.useParams()
  return <EventDetail eventId={eventId} />
}
