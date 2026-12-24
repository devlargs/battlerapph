import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import LocationDetail from '#/components/LocationDetail'
import { siteUrl } from '#/config/site'
import { pageHead } from '#/lib/seo/head-tags'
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
      scripts: [
        ldScript(
          breadcrumbJsonLd(
            [
              { name: 'Home', path: '/' },
              { name: 'Venues', path: '/locations' },
              { name: location.name, path: `/locations/${slug}` },
            ],
            siteUrl(),
          ),
        ),
        ldScript(venueJsonLd(location, siteUrl(), latestEvents(events, 20), lineups)),
      ],
      seo: {
        ...venueSnippet(location, events),
        canonicalPath: `/locations/${slug}`,
        imageUrl: location.imageSource ?? undefined,
      },
    }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: LocationDetailPage,
})

function LocationDetailPage() {
  const { locationId } = Route.useParams()
  return <LocationDetail locationId={locationId} />
}
