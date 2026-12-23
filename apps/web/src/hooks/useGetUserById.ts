import { fetchOwnProfile } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useGetUserById(
  userId: string | null | undefined,
  enabled = true,
) {
  return useApiQuery({
    queryKey: ['getUserById', userId],
    queryFn: () => fetchOwnProfile(userId!),
    enabled: enabled && !!userId,
  })
}
