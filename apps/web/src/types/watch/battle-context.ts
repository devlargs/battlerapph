export type BattleContext = {
  battleId: string
  slug?: string | null
  eventName?: string
  eventDate?: string
  leagueName?: string
  locationName?: string
  battleRecords?: unknown[]
}
