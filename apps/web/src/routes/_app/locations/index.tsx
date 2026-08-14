import { createFileRoute } from '@tanstack/react-router'
import Locations from '#/components/Locations'

export const Route = createFileRoute('/_app/locations/')({
  component: LocationsPage,
})

function LocationsPage() {
  return <Locations />
}
