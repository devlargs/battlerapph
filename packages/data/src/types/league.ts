import type { BattleHit, EventHit } from './search'

export type LeagueRef = {
  _id: string
  name: string
  slug?: string | null
}

export type LeagueDetail = LeagueRef & {
  about: string | null
  image: string | null
  website: string | null
  facebook: string | null
  instagram: string | null
  twitter: string | null
  founders: string[]
  eventCount: number
  battleCount: number
  emceeCount: number
  topBattles: BattleHit[]
  latestEvents: EventHit[]
}
