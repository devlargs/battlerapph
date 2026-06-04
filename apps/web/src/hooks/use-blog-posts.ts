import { fetchBlogPosts } from '#/services/wordpress/blog'
import { useApiQuery } from '#/utils/query-helpers'

export function useBlogPosts(options?: { perPage?: number; page?: number }) {
  const perPage = options?.perPage ?? 10
  const page = options?.page ?? 1

  return useApiQuery({
    queryKey: ['blog-posts', perPage, page],
    queryFn: () => fetchBlogPosts({ perPage, page }),
  })
}
