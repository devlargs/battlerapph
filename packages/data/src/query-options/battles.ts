import { queryOptions } from '@tanstack/react-query'

import {
  fetchBattleBySlugOrId,
  fetchEventBattles,
} from '../queries/battles'
import { apiQueryDefaults } from './defaults'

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
