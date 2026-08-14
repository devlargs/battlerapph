import { getMeilisearchConfig } from '#/config/meilisearch'
import {
  queryEmcees,
  type EmceesSortOption,
} from '#/services/meilisearch/emcees'
import { useApiQuery } from '#/utils/query-helpers'

const PAGE_SIZE = 24

export function useEmceesSearch(options: {
  query: string
  sortBy: EmceesSortOption
  page: number
  enabled?: boolean
  limit?: number
}) {
  const { isConfigured } = getMeilisearchConfig()
  const query = options.query.trim()
  const limit = options.limit ?? PAGE_SIZE

  return useApiQuery({
    queryKey: ['emcees', query, options.sortBy, options.page, limit],
    queryFn: () =>
      queryEmcees({
        query,
        sortBy: options.sortBy,
        limit,
        offset: (options.page - 1) * limit,
      }),
    enabled: isConfigured && options.enabled !== false,
    placeholderData: (prev) => prev,
  })
}

export { PAGE_SIZE as EMCEES_PAGE_SIZE }
