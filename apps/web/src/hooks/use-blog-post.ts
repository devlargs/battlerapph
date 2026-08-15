import { blogPostQueryOptions } from '#/services/query-options/blog'
import { useApiQuery } from '#/utils/query-helpers'

export function useBlogPost(slugOrId: string | undefined) {
  return useApiQuery({
    ...blogPostQueryOptions(slugOrId ?? ''),
    enabled: Boolean(slugOrId?.trim()),
  })
}
