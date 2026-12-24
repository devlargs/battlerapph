import { callRpc } from '../client'

export type SiteStats = {
  battles: number
  emcees: number
  events: number
  leagues: number
  locations: number
  lines: number
}

export async function fetchSiteStats(): Promise<SiteStats> {
  return callRpc<SiteStats>('web_site_stats')
}
