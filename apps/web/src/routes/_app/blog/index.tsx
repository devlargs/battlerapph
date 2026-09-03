import { createFileRoute } from '@tanstack/react-router'
import Blog from '#/components/Blog'
import { useAppNavigate } from '#/hooks/use-app-navigate'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/blog/')({
  head: () =>
    seoHead(
      {
        title: 'Blog — Battle Rap PH',
        description:
          'Breakdowns, features and news from the Philippine battle rap scene.',
        canonicalPath: '/blog',
      },
      siteUrl(),
    ),
  component: BlogListPage,
})

function BlogListPage() {
  const onNavigate = useAppNavigate()
  return <Blog onNavigate={onNavigate} />
}
