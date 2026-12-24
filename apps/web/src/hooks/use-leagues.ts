import { leagueDetailQueryOptions, tournamentsQueryOptions } from '@battlerapph/data'
import { useApiQuery } from '#/utils/query-helpers'

export function useLeagueDetail(handle: string) {
  const leagueQuery = useApiQuery({
    ...leagueDetailQueryOptions(handle),
    enabled: Boolean(handle),
  })
  const leagueId = leagueQuery.data?._id

  const tournamentsQuery = useApiQuery({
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
