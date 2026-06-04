import { createFileRoute } from '@tanstack/react-router'
import Events from '#/components/Events'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/events/$eventId')({
  component: EventDetailPage,
})

function EventDetailPage() {
  const { eventId } = Route.useParams()
  const onNavigate = useAppNavigate()
  return <Events eventId={eventId} onNavigate={onNavigate} />
}
