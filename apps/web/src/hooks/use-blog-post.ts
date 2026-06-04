import { fetchBlogPostBySlugOrId } from '#/services/wordpress/blog'
import { useApiQuery } from '#/utils/query-helpers'

export function useBlogPost(slugOrId: string | undefined) {
  return useApiQuery({
    queryKey: ['blog-post', slugOrId],
    queryFn: () => fetchBlogPostBySlugOrId(slugOrId!),
    enabled: Boolean(slugOrId?.trim()),
  })
}
