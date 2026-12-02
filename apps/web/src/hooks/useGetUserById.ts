import { getUserById } from '#/services/http/users'
import { useApiQuery } from '#/utils/query-helpers'

export function useGetUserById(
  userId: string | null | undefined,
  enabled = true,
) {
  return useApiQuery({
    queryKey: ['getUserById', userId],
    queryFn: () => getUserById({ id: userId! }),
    enabled: enabled && !!userId,
  })
}
