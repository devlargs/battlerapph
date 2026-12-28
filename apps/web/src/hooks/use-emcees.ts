import { isSupabaseConfigured } from '#/config/supabase'
import {
  EMCEES_PAGE_SIZE,
  emceeLettersQueryOptions,
  emceesSearchQueryOptions,
  mostViewedEmceesQueryOptions,
  randomEmceeNamesQueryOptions,
  type EmceesSortOption,
} from '@battlerapph/data'
import { useApiQuery, useArchiveQuery } from '#/utils/query-helpers'

export function useEmceesSearch(options: {
  query: string
  sortBy: EmceesSortOption
  page: number
  letter?: string
  leagueId?: string
  enabled?: boolean
  limit?: number
}) {
  const isConfigured = isSupabaseConfigured()

  return useArchiveQuery({
    ...emceesSearchQueryOptions(options),
    enabled: isConfigured && options.enabled !== false,
    placeholderData: (prev) => prev,
  })
}

export function useMostViewedEmcees(limit: number) {
  const { data } = useArchiveQuery({
    ...mostViewedEmceesQueryOptions(limit),
    enabled: isSupabaseConfigured(),
  })
  return data ?? []
}

export function useEmceeLetters() {
  const { data } = useArchiveQuery({
    ...emceeLettersQueryOptions(),
    enabled: isSupabaseConfigured(),
  })
  return data ?? []
}

export { EMCEES_PAGE_SIZE }

export function useRandomEmceeNames(options: { enabled?: boolean } = {}) {
  const isConfigured = isSupabaseConfigured()

  return useApiQuery({
    ...randomEmceeNamesQueryOptions(),
    enabled: isConfigured && options.enabled !== false,
  })
}
