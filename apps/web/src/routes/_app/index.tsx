import { createFileRoute } from '@tanstack/react-router'
import Home from '#/components/Home'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

function HomePage() {
  const onNavigate = useAppNavigate()
  return <Home onNavigate={onNavigate} />
}
