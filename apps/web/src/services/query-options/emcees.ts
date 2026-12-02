import { queryOptions } from '@tanstack/react-query'

import {
  fetchEmceeBattles,
  fetchEmceeBySlugOrId,
} from '#/services/supabase/emcees'
import { apiQueryDefaults } from '#/services/query-options/defaults'

export function emceeDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['emcee', slugOrId],
    queryFn: () => fetchEmceeBySlugOrId(slugOrId),
  })
}

export function emceeBattlesQueryOptions(emceeId: string | undefined) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['emcee-battles', emceeId],
    queryFn: () => fetchEmceeBattles(emceeId as string),
  })
}
