import { createFileRoute } from '@tanstack/react-router'
import Locations from '#/components/Locations'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { locationsQueryOptions } from '#/services/query-options/site'
import { prefetchForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/locations/')({
  loader: async ({ context }) => {
    await prefetchForSsr(context.queryClient, locationsQueryOptions())
  },
  head: () =>
    seoHead(
      {
        title: 'Venues | Where Philippine Battle Rap Happens',
        description:
          'The venues that hosted Philippine battle rap events, with every card held at each one.',
        canonicalPath: '/locations',
      },
      siteUrl(),
    ),
  component: LocationsPage,
})

function LocationsPage() {
  return <Locations />
}
