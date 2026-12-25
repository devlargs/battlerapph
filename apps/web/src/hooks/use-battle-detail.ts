import { useMemo } from 'react'
import {
  battleDetailQueryOptions,
  battleEmceeBattlesQueryOptions,
  battleVideoCountsQueryOptions,
  eventBattlesQueryOptions,
  videoCountsAreOld,
} from '@battlerapph/data'
import { type BattleDetailViewModel, mapBattleDetailToView } from '#/lib/battle-view'
import { useApiQuery, useArchiveQuery } from '#/utils/query-helpers'

export function useBattleDetail(slugOrId: string) {
  const battleQuery = useArchiveQuery({
    ...battleDetailQueryOptions(slugOrId),
    enabled: Boolean(slugOrId),
  })

  const storedBattle = battleQuery.data

  const { data: recounted } = useApiQuery({
    ...battleVideoCountsQueryOptions(storedBattle?.slug),
    enabled: Boolean(storedBattle?.slug) && videoCountsAreOld(storedBattle!, Date.now()),
  })

  const battle = useMemo(
    () => (storedBattle && recounted ? { ...storedBattle, ...recounted } : storedBattle),
    [storedBattle, recounted],
  )

  const eventId = battle?.event._id

  const relatedQuery = useArchiveQuery({
    ...eventBattlesQueryOptions(eventId),
    enabled: Boolean(eventId),
  })

  const emceeBattlesQuery = useArchiveQuery({
    ...battleEmceeBattlesQueryOptions(battle),
    enabled: Boolean(battle),
  })

  const viewModel: BattleDetailViewModel | undefined =
    battle !== undefined && battle !== null
      ? mapBattleDetailToView(battle, relatedQuery.data ?? [], emceeBattlesQuery.data ?? [])
      : undefined

  return {
    ...battleQuery,
    data: battle,
    viewModel,
    isRelatedLoading: relatedQuery.isLoading,
  }
}
