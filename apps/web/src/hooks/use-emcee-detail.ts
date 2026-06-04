import {
  fetchEmceeBattles,
  fetchEmceeBySlugOrId,
} from '#/services/graphql/emcees'
import { useApiQuery } from '#/utils/query-helpers'

export function useEmceeDetail(slugOrId: string) {
  return useApiQuery({
    queryKey: ['emcee', slugOrId],
    queryFn: () => fetchEmceeBySlugOrId(slugOrId),
    enabled: Boolean(slugOrId),
  })
}

export function useEmceeBattles(emceeId: string | undefined) {
  return useApiQuery({
    queryKey: ['emcee-battles', emceeId],
    queryFn: () => fetchEmceeBattles(emceeId!),
    enabled: Boolean(emceeId),
  })
}
