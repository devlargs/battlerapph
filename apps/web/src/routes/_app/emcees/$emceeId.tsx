import { createFileRoute } from '@tanstack/react-router'
import EmceeDetail from '#/components/EmceeDetail'

export const Route = createFileRoute('/_app/emcees/$emceeId')({
  component: EmceeDetailPage,
})

function EmceeDetailPage() {
  const { emceeId } = Route.useParams()
  return <EmceeDetail emceeId={emceeId} />
}
