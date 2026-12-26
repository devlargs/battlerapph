import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { locationPath, locationsQueryOptions } from '@battlerapph/data'
import Locations from '#/components/Locations'
import { siteUrl } from '#/config/site'
import { LOCATIONS_SEARCH_DEFAULTS, validateLocationsSearch } from '#/lib/list-search-params'
import { placeRefJsonLd } from '#/lib/seo/entity-json-ld'
import { pageHead } from '#/lib/seo/head-tags'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { venuesDescription } from '#/lib/seo/page-snippets'
import { groupVenuesByRegion } from '#/lib/venue-regions'
import { searchVenues } from '#/lib/venue-search'
import { requireForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/locations/')({
  validateSearch: validateLocationsSearch,
  search: {
    middlewares: [stripSearchParams(LOCATIONS_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: async ({ context, deps }) => {
    const options = locationsQueryOptions()
    await requireForSsr(context.queryClient, options)
    const result = context.queryClient.getQueryData(options.queryKey)
    const venues = groupVenuesByRegion(searchVenues(result?.locations ?? [], deps.q)).flatMap(
      (region) => region.venues,
    )

    return {
      seo: {
        title: 'Venues | Where Philippine Battle Rap Happens',
        description: venuesDescription(result?.locations, result?.totalCount),
        canonicalPath: '/locations',
        noindex: deps.q !== '',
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
