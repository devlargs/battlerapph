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
  /** Defer the request — used by callers whose page depends on a prior query. */
  enabled?: boolean
}) {
  const { isConfigured } = getMeilisearchConfig()
  const query = options.query.trim()

  return useApiQuery({
    queryKey: ['emcees', query, options.sortBy, options.page],
    queryFn: () =>
      queryEmcees({
        query,
        sortBy: options.sortBy,
        limit: PAGE_SIZE,
        offset: (options.page - 1) * PAGE_SIZE,
      }),
    enabled: isConfigured && options.enabled !== false,
    placeholderData: (prev) => prev,
  })
}

export { PAGE_SIZE as EMCEES_PAGE_SIZE }
