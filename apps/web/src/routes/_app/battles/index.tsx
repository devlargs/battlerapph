import { createFileRoute } from '@tanstack/react-router'
import Battles from '#/components/Battles'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/battles/')({
  component: BattlesPage,
})

function BattlesPage() {
  const onNavigate = useAppNavigate()
  return <Battles onNavigate={onNavigate} />
}
