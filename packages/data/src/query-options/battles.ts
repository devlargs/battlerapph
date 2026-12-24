import { queryOptions } from '@tanstack/react-query'

import {
  fetchBattleBySlugOrId,
  fetchBattleEmceeBattles,
  fetchBattleYears,
  fetchEventBattles,
  fetchYearBattles,
  otherBattlesPerEmcee,
} from '../queries/battles'
import type { BattleDetail } from '../types/battle'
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

export function battleEmceeBattlesQueryOptions(
  battle: Pick<BattleDetail, '_id' | 'emcees'> | null | undefined,
) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['battle-emcee-battles', battle?._id],
    queryFn: () =>
      fetchBattleEmceeBattles(battle!._id, otherBattlesPerEmcee(battle!.emcees.length)),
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
