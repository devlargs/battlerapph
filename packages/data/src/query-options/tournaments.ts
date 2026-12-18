import { queryOptions } from '@tanstack/react-query'

import {
  fetchTournamentBySlugOrId,
  queryTournaments,
  type TournamentsParams,
} from '../queries/tournaments'
import { apiQueryDefaults } from './defaults'

export function tournamentsQueryOptions(params: TournamentsParams = {}) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['tournaments', params.leagueId ?? '', params.year ?? null],
    queryFn: () => queryTournaments(params),
  })
}

export function tournamentDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['tournament', slugOrId],
    queryFn: () => fetchTournamentBySlugOrId(slugOrId),
  })
}
