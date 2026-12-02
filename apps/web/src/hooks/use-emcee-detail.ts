import {
  emceeBattlesQueryOptions,
  emceeDetailQueryOptions,
} from '#/services/query-options/emcees'
import { useApiQuery } from '#/utils/query-helpers'

export function useEmceeDetail(slugOrId: string) {
  return useApiQuery({
    ...emceeDetailQueryOptions(slugOrId),
    enabled: Boolean(slugOrId),
  })
}

export function useEmceeBattles(emceeId: string | undefined) {
  return useApiQuery({
    ...emceeBattlesQueryOptions(emceeId),
    enabled: Boolean(emceeId),
  })
}
