import { isSupabaseConfigured } from '#/config/supabase'
import {
  tournamentDetailQueryOptions,
  tournamentsQueryOptions,
  type TournamentsParams,
} from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useTournaments(params: TournamentsParams) {
  return useArchiveQuery({
    ...tournamentsQueryOptions(params),
    enabled: isSupabaseConfigured(),
    placeholderData: (prev) => prev,
  })
}

export function useTournamentDetail(slugOrId: string) {
  return useArchiveQuery({
    ...tournamentDetailQueryOptions(slugOrId),
    enabled: isSupabaseConfigured(),
  })
}
