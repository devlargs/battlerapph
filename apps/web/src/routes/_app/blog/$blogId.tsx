import { createFileRoute, notFound } from '@tanstack/react-router'
import Blog from '#/components/Blog'
import { useAppNavigate } from '#/hooks/use-app-navigate'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { stripHtml, truncate } from '#/lib/seo/text'
import { blogPostQueryOptions } from '#/services/query-options/blog'

export const Route = createFileRoute('/_app/blog/$blogId')({
  loader: async ({ context, params }) => {
    const post = await context.queryClient
      .ensureQueryData(blogPostQueryOptions(params.blogId))
      .catch(() => null)

    if (!post) throw notFound()

    return {
      seo: {
        title: truncate(post.title, 70),
        description: truncate(stripHtml(post.excerpt), 170),
        canonicalPath: `/blog/${post.slug}`,
        imageUrl: post.image,
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData?.seo) return {}
    return seoHead({ ...loaderData.seo, type: 'article' }, siteUrl())
  },
  component: BlogPostPage,
})

function BlogPostPage() {
  const { blogId } = Route.useParams()
  const onNavigate = useAppNavigate()
  return <Blog blogId={blogId} onNavigate={onNavigate} />
}
