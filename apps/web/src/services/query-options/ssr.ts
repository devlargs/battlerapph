import type { QueryClient, QueryKey } from '@tanstack/react-query'

type EnsureQueryDataArg = Parameters<QueryClient['ensureQueryData']>[0]

export async function prefetchForSsr(
  queryClient: QueryClient,
  options: { queryKey: QueryKey },
): Promise<void> {
  const request = options as unknown as EnsureQueryDataArg

  if (!import.meta.env.SSR) {
    void queryClient.prefetchQuery(request)
    return
  }

  await queryClient.ensureQueryData(request).catch(() => undefined)
}
