import { createFileRoute } from '@tanstack/react-router'
import Locations from '#/components/Locations'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/locations/')({
  head: () =>
    seoHead(
      {
        title: 'Venues — Where Philippine Battle Rap Happens',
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
