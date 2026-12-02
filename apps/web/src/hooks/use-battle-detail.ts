import {
  mapBattleDetailToView,
  type BattleDetailViewModel,
} from '#/services/supabase/battles'
import {
  battleDetailQueryOptions,
  eventBattlesQueryOptions,
} from '#/services/query-options/battles'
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

  const viewModel: BattleDetailViewModel | undefined =
    battleQuery.data !== undefined && battleQuery.data !== null
      ? mapBattleDetailToView(battleQuery.data, relatedQuery.data ?? [])
      : undefined

  return {
    ...battleQuery,
    viewModel,
    isRelatedLoading: relatedQuery.isLoading,
  }
}
