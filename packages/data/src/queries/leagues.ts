import { callRpc } from '../client'
import type { LeagueDetail } from '../types/league'

export async function fetchLeagueBySlugOrId(slugOrId: string): Promise<LeagueDetail | null> {
  return callRpc<LeagueDetail | null>('web_league_detail', { p_handle: slugOrId })
}
