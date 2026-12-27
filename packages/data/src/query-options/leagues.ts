import { queryOptions } from '@tanstack/react-query'

import { fetchLeagueBySlugOrId, fetchLeagues } from '../queries/leagues'
import { apiQueryDefaults } from './defaults'

export function leaguesQueryOptions() {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['leagues'],
    queryFn: () => fetchLeagues(),
  })
}

export function leagueDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['league', slugOrId],
    queryFn: () => fetchLeagueBySlugOrId(slugOrId),
  })
}
