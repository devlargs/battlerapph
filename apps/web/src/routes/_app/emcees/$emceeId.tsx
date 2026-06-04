import { createFileRoute } from '@tanstack/react-router'
import EmceeDetail from '#/components/EmceeDetail'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/emcees/$emceeId')({
  component: EmceeDetailPage,
})

function EmceeDetailPage() {
  const { emceeId } = Route.useParams()
  const onNavigate = useAppNavigate()
  return <EmceeDetail emceeId={emceeId} onNavigate={onNavigate} />
}
