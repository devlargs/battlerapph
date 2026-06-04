import { createFileRoute } from '@tanstack/react-router'
import Emcees from '#/components/Emcees'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/emcees/')({
  component: EmceesPage,
})

function EmceesPage() {
  const onNavigate = useAppNavigate()
  return <Emcees onNavigate={onNavigate} />
}
