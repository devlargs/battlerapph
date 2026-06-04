import { createFileRoute } from '@tanstack/react-router'
import Blog from '#/components/Blog'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/blog/')({
  component: BlogListPage,
})

function BlogListPage() {
  const onNavigate = useAppNavigate()
  return <Blog onNavigate={onNavigate} />
}
