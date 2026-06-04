import { createFileRoute } from '@tanstack/react-router'
import Events from '#/components/Events'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/events/')({
  component: EventsListPage,
})

function EventsListPage() {
  const onNavigate = useAppNavigate()
  return <Events onNavigate={onNavigate} />
}
