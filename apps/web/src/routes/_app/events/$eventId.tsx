import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import EventDetail from '#/components/EventDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { eventJsonLd } from '#/lib/seo/entity-json-ld'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { eventShareImage } from '#/lib/seo/event-seo'
import { eventEmcees } from '#/lib/event-results'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import {
  eventBattlesQueryOptions,
  eventDetailQueryOptions,
  eventNeighboursQueryOptions,
  locationDetailQueryOptions,
  resolveEventImage,
} from '@battlerapph/data'
import { ARCHIVE_STALE_TIME } from '#/lib/archive-lifetime'
import { eventSnippet } from '#/lib/seo/page-snippets'
import { formerSlugRedirect } from '#/lib/former-slug'
import { loadMainList } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/events/$eventId')({
  loader: async ({ context, params, location }) => {
    const event = await context.queryClient
      .ensureQueryData(eventDetailQueryOptions(params.eventId))

    if (!event) throw notFound()

    const currentSlug = formerSlugRedirect(params.eventId, event)
    if (currentSlug) {
      throw redirect({
        to: '/events/$eventId',
        params: { eventId: currentSlug },
        search: location.search,
        statusCode: 301,
      })
    }

    const venueHandle = event.location?.slug ?? event.location?._id
    const [battles, venue] = await Promise.all([
      loadMainList(context.queryClient, eventBattlesQueryOptions(event._id)),
      venueHandle
        ? context.queryClient
            .ensureQueryData(locationDetailQueryOptions(venueHandle))
            .catch(() => null)
        : null,
      context.queryClient.prefetchQuery({
        ...eventNeighboursQueryOptions(event._id),
        staleTime: ARCHIVE_STALE_TIME,
      }),
    ])

    const slug = event.slug ?? event._id
    const snippet = eventSnippet(event, battles)

    return {
      jsonLd: {
        event: eventJsonLd(event, eventEmcees(battles), venue, siteUrl(), snippet.description),
        battles: battles.length
          ? itemListJsonLd(
              {
                name: `${event.name} battles`,
                itemPaths: battles.map((battle) => `/battles/${battle.slug ?? battle._id}`),
                itemNames: battles.map((battle) => battle.name),
              },
              siteUrl(),
            )
          : null,
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
          { name: event.name, path: `/events/${slug}` },
        ],
      },
      seo: {
        ...snippet,
        canonicalPath: `/events/${slug}`,
        ...eventShareImage(resolveEventImage(event)),
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}

    const base = siteUrl()

    return {
      ...seoHead(loaderData.seo, base),
      scripts: [
        ldScript(breadcrumbJsonLd(loaderData.jsonLd.crumbs, base)),
        ldScript(loaderData.jsonLd.event),
        ...(loaderData.jsonLd.battles ? [ldScript(loaderData.jsonLd.battles)] : []),
      ],
    }
  },
  component: EventDetailPage,
})

function EventDetailPage() {
  const { eventId } = Route.useParams()
  return <EventDetail eventId={eventId} />
}
