import { createFileRoute } from '@tanstack/react-router'
import LocationDetail from '#/components/LocationDetail'

export const Route = createFileRoute('/_app/locations/$locationId')({
  component: LocationDetailPage,
})

function LocationDetailPage() {
  const { locationId } = Route.useParams()
  return <LocationDetail locationId={locationId} />
}
