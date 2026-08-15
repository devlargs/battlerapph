import { createFileRoute, notFound } from '@tanstack/react-router'
import LocationDetail from '#/components/LocationDetail'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { truncate } from '#/lib/seo/text'
import {
  locationDetailQueryOptions,
  locationEventsQueryOptions,
} from '#/services/query-options/locations'
import { isMissingRecordError } from '#/utils/fetchGraphQL'

export const Route = createFileRoute('/_app/locations/$locationId')({
  loader: async ({ context, params }) => {
    const location = await context.queryClient
      .ensureQueryData(locationDetailQueryOptions(params.locationId))
      .catch((error: unknown) => {
        if (isMissingRecordError(error)) return null
        throw error
      })

    if (!location) throw notFound()

    await context.queryClient
      .ensureQueryData(locationEventsQueryOptions(location._id))
      .catch(() => undefined)

    const slug = location.slug ?? location._id
    const place = [location.province, location.region]
      .filter(Boolean)
      .join(', ')

    return {
      seo: {
        title: truncate(`${location.name} — Battle Rap Events`, 70),
        description: truncate(
          `Battle rap events held at ${location.name}${place ? `, ${place}` : ''}. Browse the line-ups and full battle transcripts on Battle Rap PH.`,
          170,
        ),
        canonicalPath: `/locations/${slug}`,
        imageUrl: location.imageSource ?? undefined,
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}
    return seoHead(loaderData.seo, siteUrl())
  },
  component: LocationDetailPage,
})

function LocationDetailPage() {
  const { locationId } = Route.useParams()
  return <LocationDetail locationId={locationId} />
}
