import { createFileRoute } from '@tanstack/react-router'
import EventDetail from '#/components/EventDetail'

export const Route = createFileRoute('/_app/events/$eventId')({
  component: EventDetailPage,
})

function EventDetailPage() {
  const { eventId } = Route.useParams()
  return <EventDetail eventId={eventId} />
}
