import { queryOptions } from '@tanstack/react-query'

import { fetchBlogPostBySlugOrId } from '#/services/wordpress/blog'
import { apiQueryDefaults } from '#/services/query-options/defaults'

export function blogPostQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['blog-post', slugOrId],
    queryFn: () => fetchBlogPostBySlugOrId(slugOrId),
  })
}
