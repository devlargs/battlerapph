export type EmceeSocials = {
  facebook?: string | null
  instagram?: string | null
  twitter?: string | null
  youtube?: string | null
  spotify?: string | null
}

export type EmceeHit = {
  _id: string
  alias: string
  slug?: string | null
  firstName?: string | null
  lastName?: string | null
  shortDescription?: string | null
  imageSource?: string | null
  socials?: EmceeSocials | null
  /** Total YouTube views of the emcee's battles (directory search only). */
  totalViews?: number | null
}

export type BattleHit = {
  _id: string
  name: string
  slug?: string | null
  type?: string | null
  youtubeId?: string | null
  youtubeViews?: number
  eventId?: string | null
  eventName?: string | null
  leagueId?: string | null
  leagueName?: string | null
  leagueSlug?: string | null
  emceeIds?: string[]
  emceeAliases?: string[]
  emceeImageSources?: (string | null)[]
  updatedAt?: string | null
}

export type BattleYear = {
  year: number
  battles: number
  updatedAt?: string | null
}

export type YearBattle = {
  _id: string
  name: string
  slug?: string | null
  type?: string | null
  youtubeViews: number
  eventId: string
  eventName: string
  eventSlug?: string | null
  eventDate: string
}

export type LeagueOption = {
  _id: string
  name: string
  slug?: string | null
}

export type EventFilterOption = {
  _id: string
  name: string
  slug?: string | null
  leagueId?: string | null
  leagueName?: string | null
}

export type EventHit = {
  _id: string
  name: string
  slug?: string | null
  date?: string | null
  leagueId?: string | null
  leagueName?: string | null
  leagueSlug?: string | null
  locationId?: string | null
  imageSource?: string | null
  updatedAt?: string | null
}

export type LineHit = {
  _id: string
  battleId: string
  battleName: string
  battleSlug?: string | null
  speaker: string
  text: string
  timestamp: number
  lineId: number
}

export type VerseLineHit = {
  _id: string
  battleId: string
  battleName: string
  battleSlug?: string | null
  lineId: number
  text: string
  timestamp: number
}

export type VerseLinesCursor = {
  battleId: string
  lineId: number
}

export type VerseLinesPage = {
  hits: VerseLineHit[]
  nextCursor: VerseLinesCursor | null
  totalLines: number | null
  totalBattles: number | null
}

export type OmnisearchResults = {
  emcees: EmceeHit[]
  battles: BattleHit[]
  events: EventHit[]
  verses: LineHit[]
}
