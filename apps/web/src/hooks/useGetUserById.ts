import { fetchOwnProfile } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

const RECHECK_INTERVAL = 60 * 1000

export function useGetUserById(
  userId: string | null | undefined,
  enabled = true,
) {
  return useApiQuery({
    queryKey: ['getUserById', userId],
    queryFn: () => fetchOwnProfile(userId!),
    enabled: enabled && !!userId,
    refetchInterval: RECHECK_INTERVAL,
    refetchOnWindowFocus: 'always',
  })
}
