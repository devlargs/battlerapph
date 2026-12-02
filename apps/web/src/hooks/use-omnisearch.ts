import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '#/config/supabase'
import { queryOmnisearch } from '#/services/supabase/omnisearch'

const DEBOUNCE_MS = 300

export function useOmnisearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const isConfigured = isSupabaseConfigured()

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setDebouncedQuery('')
      return
    }
    const timer = window.setTimeout(() => setDebouncedQuery(trimmed), DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query])

  return useQuery({
    queryKey: ['omnisearch', debouncedQuery],
    queryFn: () => queryOmnisearch(debouncedQuery),
    enabled: isConfigured && debouncedQuery.length > 0,
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  })
}
