import { createFileRoute } from '@tanstack/react-router'
import { locationPath, locationsQueryOptions } from '@battlerapph/data'
import Locations from '#/components/Locations'
import { siteUrl } from '#/config/site'
import { placeRefJsonLd } from '#/lib/seo/entity-json-ld'
import { pageHead } from '#/lib/seo/head-tags'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { venuesDescription } from '#/lib/seo/page-snippets'
import { groupVenuesByRegion } from '#/lib/venue-regions'
import { requireForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/locations/')({
  loader: async ({ context }) => {
    const options = locationsQueryOptions()
    await requireForSsr(context.queryClient, options)
    const result = context.queryClient.getQueryData(options.queryKey)
    const venues = groupVenuesByRegion(result?.locations ?? []).flatMap((region) => region.venues)

    return {
      seo: {
        title: 'Venues | Where Philippine Battle Rap Happens',
        description: venuesDescription(result?.locations, result?.totalCount),
        canonicalPath: '/locations',
      },
      scripts: listPageScripts(
        {
          name: 'Venues',
          path: '/locations',
          itemPaths: venues.map(locationPath),
          itemNames: venues.map((venue) => venue.name),
          items: venues.map((venue) => placeRefJsonLd(venue, siteUrl())),
        },
        siteUrl(),
      ),
    }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: Locations,
})
