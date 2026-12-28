import type { QueryClient } from '@tanstack/react-query'
import {
  eventFilterLeaguesQueryOptions,
  findLeague,
  leagueDetailQueryOptions,
  leagueHandle,
} from '@battlerapph/data'
import { ARCHIVE_STALE_TIME } from '#/lib/archive-lifetime'

export type LeagueFilterMatch = { leagueId?: string; currentHandle: string }

export async function matchLeagueFilter(
  queryClient: QueryClient,
  handle: string,
): Promise<LeagueFilterMatch> {
  if (!handle) return { currentHandle: '' }

  const leagues = await queryClient.ensureQueryData({
    ...eventFilterLeaguesQueryOptions(),
    staleTime: ARCHIVE_STALE_TIME,
  })
  const league =
    findLeague(leagues, handle) ?? (await queryClient.ensureQueryData(leagueDetailQueryOptions(handle)))

  return league
    ? { leagueId: league._id, currentHandle: leagueHandle(league) }
    : { leagueId: handle, currentHandle: handle }
}
