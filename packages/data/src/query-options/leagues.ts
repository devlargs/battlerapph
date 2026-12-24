import { queryOptions } from '@tanstack/react-query'

import { fetchLeagueBySlugOrId } from '../queries/leagues'
import { apiQueryDefaults } from './defaults'

export function leagueDetailQueryOptions(slugOrId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: ['league', slugOrId],
    queryFn: () => fetchLeagueBySlugOrId(slugOrId),
  })
}
