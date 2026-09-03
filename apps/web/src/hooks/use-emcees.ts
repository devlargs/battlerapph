import { getMeilisearchConfig } from '#/config/meilisearch'
import type { EmceesSortOption } from '#/services/meilisearch/emcees'
import {
  EMCEES_PAGE_SIZE,
  emceesSearchQueryOptions,
} from '#/services/query-options/search'
import { useApiQuery } from '#/utils/query-helpers'

export function useEmceesSearch(options: {
  query: string
  sortBy: EmceesSortOption
  page: number
  enabled?: boolean
  limit?: number
}) {
  const { isConfigured } = getMeilisearchConfig()

  return useApiQuery({
    ...emceesSearchQueryOptions(options),
    enabled: isConfigured && options.enabled !== false,
    placeholderData: (prev) => prev,
  })
}

export { EMCEES_PAGE_SIZE }
