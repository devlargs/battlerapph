import {
  battleDetailQueryOptions,
  battleEmceeBattlesQueryOptions,
  eventBattlesQueryOptions,
} from '@battlerapph/data'
import { type BattleDetailViewModel, mapBattleDetailToView } from '#/lib/battle-view'
import { useApiQuery } from '#/utils/query-helpers'

export function useBattleDetail(slugOrId: string) {
  const battleQuery = useApiQuery({
    ...battleDetailQueryOptions(slugOrId),
    enabled: Boolean(slugOrId),
  })

  const eventId = battleQuery.data?.event._id

  const relatedQuery = useApiQuery({
    ...eventBattlesQueryOptions(eventId),
    enabled: Boolean(eventId),
  })

  const emceeBattlesQuery = useApiQuery({
    ...battleEmceeBattlesQueryOptions(battleQuery.data),
    enabled: Boolean(battleQuery.data),
  })

  const viewModel: BattleDetailViewModel | undefined =
    battleQuery.data !== undefined && battleQuery.data !== null
      ? mapBattleDetailToView(battleQuery.data, relatedQuery.data ?? [], emceeBattlesQuery.data ?? [])
      : undefined

  return {
    ...battleQuery,
    viewModel,
    isRelatedLoading: relatedQuery.isLoading,
  }
}
