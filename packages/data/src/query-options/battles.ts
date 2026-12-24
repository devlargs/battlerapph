import { queryOptions } from '@tanstack/react-query'

import {
  fetchBattleBySlugOrId,
  fetchBattleYears,
  fetchEventBattles,
  fetchYearBattles,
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

export function battleYearsQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['battle-years'],
    queryFn: () => fetchBattleYears(),
  })
}

export function yearBattlesQueryOptions(year: number) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['year-battles', year],
    queryFn: () => fetchYearBattles(year),
  })
}
