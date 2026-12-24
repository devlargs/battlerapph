import { emceeBattlesQueryOptions, emceeDetailQueryOptions } from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useEmceeDetail(slugOrId: string) {
  return useArchiveQuery({
    ...emceeDetailQueryOptions(slugOrId),
    enabled: Boolean(slugOrId),
  })
}

export function useEmceeBattles(emceeId: string | undefined) {
  return useArchiveQuery({
    ...emceeBattlesQueryOptions(emceeId),
    enabled: Boolean(emceeId),
  })
}
