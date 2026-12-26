import {
  leagueDetailQueryOptions,
  leaguesQueryOptions,
  tournamentsQueryOptions,
} from '@battlerapph/data'
import { useArchiveQuery } from '#/utils/query-helpers'

export function useLeagues() {
  return useArchiveQuery(leaguesQueryOptions())
}

export function useLeagueDetail(handle: string) {
  const leagueQuery = useArchiveQuery({
    ...leagueDetailQueryOptions(handle),
    enabled: Boolean(handle),
  })
  const leagueId = leagueQuery.data?._id

  const tournamentsQuery = useArchiveQuery({
    ...tournamentsQueryOptions({ leagueId }),
    enabled: Boolean(leagueId),
  })

  return {
    league: leagueQuery.data ?? null,
    tournaments: tournamentsQuery.data?.hits ?? null,
    isLoading: leagueQuery.isLoading,
    isError: leagueQuery.isError,
    error: leagueQuery.error,
  }
}
