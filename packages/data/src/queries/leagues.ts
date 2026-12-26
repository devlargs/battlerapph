import { callRpc } from '../client'
import type { LeagueDetail, LeagueListItem } from '../types/league'

export async function fetchLeagues(): Promise<LeagueListItem[]> {
  return callRpc<LeagueListItem[]>('web_leagues')
}

export async function fetchLeagueBySlugOrId(slugOrId: string): Promise<LeagueDetail | null> {
  return callRpc<LeagueDetail | null>('web_league_detail', { p_handle: slugOrId })
}
