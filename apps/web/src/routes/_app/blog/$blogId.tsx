import { createFileRoute } from '@tanstack/react-router'
import Blog from '#/components/Blog'
import { useAppNavigate } from '#/hooks/use-app-navigate'

export const Route = createFileRoute('/_app/blog/$blogId')({
  component: BlogPostPage,
})

function BlogPostPage() {
  const { blogId } = Route.useParams()
  const onNavigate = useAppNavigate()
  return <Blog blogId={blogId} onNavigate={onNavigate} />
}
