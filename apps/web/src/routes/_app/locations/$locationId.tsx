import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import LocationDetail from '#/components/LocationDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { placeJsonLd } from '#/lib/seo/entity-json-ld'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import { locationDetailQueryOptions, locationEventsQueryOptions } from '@battlerapph/data'
import { latestEvents, venueSnippet } from '#/lib/seo/page-snippets'
import { formerSlugRedirect } from '#/lib/former-slug'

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

    const events =
      (await context.queryClient
        .ensureQueryData(locationEventsQueryOptions(location._id))
        .catch(() => undefined)) ?? []

    const slug = location.slug ?? location._id

    return {
      jsonLd: {
        place: placeJsonLd(location, siteUrl(), latestEvents(events, 20)),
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
        ldScript(loaderData.jsonLd.place),
      ],
    }
  },
  component: LocationDetailPage,
})

function LocationDetailPage() {
  const { locationId } = Route.useParams()
  return <LocationDetail locationId={locationId} />
}
