import { callRpc } from '#/services/supabase/client'

export type SiteStats = {
  battles: number
  emcees: number
  events: number
  leagues: number
  locations: number
}

export async function fetchSiteStats(): Promise<SiteStats> {
  return callRpc<SiteStats>('web_site_stats')
}
