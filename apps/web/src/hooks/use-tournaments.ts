import { isSupabaseConfigured } from '#/config/supabase'
import {
  tournamentDetailQueryOptions,
  tournamentsQueryOptions,
  type TournamentsParams,
} from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useTournaments(params: TournamentsParams) {
  return useApiQuery({
    ...tournamentsQueryOptions(params),
    enabled: isSupabaseConfigured(),
    placeholderData: (prev) => prev,
  })
}

export function useTournamentDetail(slugOrId: string) {
  return useApiQuery({
    ...tournamentDetailQueryOptions(slugOrId),
    enabled: isSupabaseConfigured(),
  })
}
