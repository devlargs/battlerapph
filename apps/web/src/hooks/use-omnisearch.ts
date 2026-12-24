import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '#/config/supabase'
import { queryOmnisearch, verseLinesInfiniteQueryOptions } from '@battlerapph/data'

const DEBOUNCE_MS = 300

function useDebouncedQuery(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setDebouncedQuery('')
      return
    }
    const timer = window.setTimeout(() => setDebouncedQuery(trimmed), DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query])

  return debouncedQuery
}

export function useOmnisearch(query: string) {
  const debouncedQuery = useDebouncedQuery(query)
  const isConfigured = isSupabaseConfigured()
  const lineOptions = verseLinesInfiniteQueryOptions(debouncedQuery)

  const results = useQuery({
    queryKey: ['omnisearch', debouncedQuery],
    queryFn: () => queryOmnisearch(debouncedQuery),
    enabled: isConfigured && debouncedQuery.length > 0,
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  })

  const lines = useInfiniteQuery({
    ...lineOptions,
    enabled: isConfigured && lineOptions.enabled !== false,
    placeholderData: (prev) => prev,
  })

  return { results, lines }
}
