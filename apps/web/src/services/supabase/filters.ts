import { callRpc } from '#/services/supabase/client'
import type {
  EventFilterOption,
  LeagueOption,
} from '#/services/supabase/types/search'

export async function queryLeaguesForFilter(): Promise<LeagueOption[]> {
  const leagues = await callRpc<LeagueOption[] | null>('web_filter_leagues')
  return leagues ?? []
}

export async function queryEventsForFilter(
  leagueId?: string,
): Promise<EventFilterOption[]> {
  const events = await callRpc<EventFilterOption[] | null>('web_filter_events', {
    p_league_id: leagueId || null,
  })
  return events ?? []
}
