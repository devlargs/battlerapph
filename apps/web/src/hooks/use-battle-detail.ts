import {
  fetchBattleBySlugOrId,
  fetchEventBattles,
  mapBattleDetailToView,
  type BattleDetailViewModel,
} from '#/services/graphql/battles'
import { useApiQuery } from '#/utils/query-helpers'

export function useBattleDetail(slugOrId: string) {
  const battleQuery = useApiQuery({
    queryKey: ['battle', slugOrId],
    queryFn: () => fetchBattleBySlugOrId(slugOrId),
    enabled: Boolean(slugOrId),
  })

  const eventId = battleQuery.data?.event._id

  const relatedQuery = useApiQuery({
    queryKey: ['event-battles', eventId],
    queryFn: () => fetchEventBattles(eventId!),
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
