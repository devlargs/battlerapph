import { queryOptions } from '@tanstack/react-query'

import {
  fetchBattleBySlugOrId,
  fetchEventBattles,
} from '#/services/supabase/battles'
import { apiQueryDefaults } from '#/services/query-options/defaults'

export function battleDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['battle', slugOrId],
    queryFn: () => fetchBattleBySlugOrId(slugOrId),
  })
}

export function eventBattlesQueryOptions(eventId: string | undefined) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['event-battles', eventId],
    queryFn: () => fetchEventBattles(eventId as string),
  })
}
