export type BattleContext = {
  battleId: string
  slug?: string | null
  eventName?: string
  eventDate?: string
  leagueName?: string
  locationName?: string
  leagueId?: string
  leagueSlug?: string | null
  eventId?: string
  eventSlug?: string | null
  emceeAliasesById?: Record<string, string>
  emceeSlugsById?: Record<string, string>
  battleRecords?: unknown[]
}
