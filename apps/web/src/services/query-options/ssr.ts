import type { EnsureQueryDataOptions, QueryClient, QueryKey } from '@tanstack/react-query'
import { isSupabaseConfigured } from '#/config/supabase'
import { ARCHIVE_STALE_TIME } from '#/lib/archive-lifetime'

type EnsureQueryDataArg = Parameters<QueryClient['ensureQueryData']>[0]

export async function requireForSsr(
  queryClient: QueryClient,
  options: { queryKey: QueryKey },
): Promise<void> {
  const request = { ...options, staleTime: ARCHIVE_STALE_TIME } as unknown as EnsureQueryDataArg

  if (!import.meta.env.SSR) {
    void queryClient.prefetchQuery(request)
    return
  }

  if (!isSupabaseConfigured()) return
  await queryClient.ensureQueryData(request)
}

export async function loadMainList<TItem, TQueryKey extends QueryKey>(
  queryClient: QueryClient,
  options: EnsureQueryDataOptions<TItem[], Error, TItem[], TQueryKey>,
): Promise<TItem[]> {
  try {
    return await queryClient.ensureQueryData(options)
  } catch (error) {
    if (import.meta.env.SSR) throw error
    return []
  }
}

export function prefetchForSsr(
  queryClient: QueryClient,
  options: { queryKey: QueryKey },
): Promise<void> {
  return requireForSsr(queryClient, options).catch(() => undefined)
}
