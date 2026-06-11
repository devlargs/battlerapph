import { createFileRoute } from '@tanstack/react-router'
import ReferenceStats from '#/components/ReferenceStats'

export const Route = createFileRoute('/_app/stats/')({
  component: StatsPage,
})

function StatsPage() {
  return <ReferenceStats />
}
