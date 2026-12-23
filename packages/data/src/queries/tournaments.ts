import { callRpc } from '../client'
import type { TournamentDetail, TournamentsResult } from '../types/tournament'

export type TournamentsParams = {
  leagueId?: string
  year?: number
}

export async function queryTournaments(
  params: TournamentsParams = {},
): Promise<TournamentsResult> {
  const result = await callRpc<TournamentsResult | null>('web_tournaments', {
    p_league_id: params.leagueId || null,
    p_year: params.year ?? null,
  })
  return result ?? { hits: [], leagues: [], years: [] }
}

export async function fetchTournamentBySlugOrId(
  slugOrId: string,
): Promise<TournamentDetail | null> {
  return callRpc<TournamentDetail | null>('web_tournament_detail', {
    p_handle: slugOrId,
  })
}

export function tournamentPath(tournament: { _id: string; slug: string | null }): string {
  return `/tournaments/${tournament.slug ?? tournament._id}`
}
