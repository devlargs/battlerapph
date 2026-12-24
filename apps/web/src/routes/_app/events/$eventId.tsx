import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import EventDetail from '#/components/EventDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { eventJsonLd } from '#/lib/seo/entity-json-ld'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import {
  eventBattlesQueryOptions,
  eventDetailQueryOptions,
  locationDetailQueryOptions,
} from '@battlerapph/data'
import { eventSnippet } from '#/lib/seo/page-snippets'
import { formerSlugRedirect } from '#/lib/former-slug'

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

    const battles = await context.queryClient
      .ensureQueryData(eventBattlesQueryOptions(event._id))
      .catch(() => undefined)

    const venueHandle = event.location?.slug ?? event.location?._id
    const venue = venueHandle
      ? await context.queryClient
          .ensureQueryData(locationDetailQueryOptions(venueHandle))
          .catch(() => null)
      : null

    const performers = [
      ...new Set(
        (battles ?? []).flatMap((battle) =>
          battle.emcees.map((emcee) => emcee.alias),
        ),
      ),
    ]

    const slug = event.slug ?? event._id
    const snippet = eventSnippet(event, battles ?? [])

    return {
      jsonLd: {
        event: eventJsonLd(event, performers, venue, siteUrl(), snippet.description),
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
          { name: event.name, path: `/events/${slug}` },
        ],
      },
      seo: {
        ...snippet,
        canonicalPath: `/events/${slug}`,
        imageUrl: event.imageSource ?? event.image ?? undefined,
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
      ],
    }
  },
  component: EventDetailPage,
})

function EventDetailPage() {
  const { eventId } = Route.useParams()
  return <EventDetail eventId={eventId} />
}
