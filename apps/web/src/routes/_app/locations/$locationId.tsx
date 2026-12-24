import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import LocationDetail from '#/components/LocationDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { venueJsonLd } from '#/lib/seo/entity-json-ld'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import {
  fetchLocationLineups,
  locationDetailQueryOptions,
  locationEventsQueryOptions,
  locationStatsQueryOptions,
} from '@battlerapph/data'
import { latestEvents, venueSnippet } from '#/lib/seo/page-snippets'
import { formerSlugRedirect } from '#/lib/former-slug'
import { loadMainList } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/locations/$locationId')({
  loader: async ({ context, params, location: address }) => {
    const location = await context.queryClient
      .ensureQueryData(locationDetailQueryOptions(params.locationId))

    if (!location) throw notFound()

    const currentSlug = formerSlugRedirect(params.locationId, location)
    if (currentSlug) {
      throw redirect({
        to: '/locations/$locationId',
        params: { locationId: currentSlug },
        search: address.search,
        statusCode: 301,
      })
    }

    const [events, lineups] = await Promise.all([
      loadMainList(context.queryClient, locationEventsQueryOptions(location._id)),
      fetchLocationLineups(location._id).catch(() => ({})),
      context.queryClient
        .ensureQueryData(locationStatsQueryOptions(location._id))
        .catch(() => undefined),
    ])

    const slug = location.slug ?? location._id

    return {
      jsonLd: {
        venue: venueJsonLd(location, siteUrl(), latestEvents(events, 20), lineups),
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Venues', path: '/locations' },
          { name: location.name, path: `/locations/${slug}` },
        ],
      },
      seo: {
        ...venueSnippet(location, events),
        canonicalPath: `/locations/${slug}`,
        imageUrl: location.imageSource ?? undefined,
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
        ldScript(loaderData.jsonLd.venue),
      ],
    }
  },
  component: LocationDetailPage,
})

function LocationDetailPage() {
  const { locationId } = Route.useParams()
  return <LocationDetail locationId={locationId} />
}
