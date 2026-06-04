export type MeilisearchEmceeSocials = {
  facebook?: string | null
  instagram?: string | null
  twitter?: string | null
  youtube?: string | null
  spotify?: string | null
}

export type MeilisearchEmceeHit = {
  _id: string
  alias: string
  slug?: string | null
  firstName?: string | null
  lastName?: string | null
  shortDescription?: string | null
  imageSource?: string | null
  socials?: MeilisearchEmceeSocials | null
}

export type MeilisearchBattleHit = {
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
  emceeIds?: string[]
  emceeAliases?: string[]
  /** Parallel to emceeIds — emcee profile image URLs */
  emceeImageSources?: (string | null)[]
  updatedAt?: string | null
}

export type MeilisearchLeagueHit = {
  _id: string
  name: string
  slug?: string | null
}

export type MeilisearchEventFilterHit = {
  _id: string
  name: string
  slug?: string | null
  leagueId?: string | null
  leagueName?: string | null
}

export type MeilisearchEventHit = {
  _id: string
  name: string
  slug?: string | null
  date?: string | null
  leagueId?: string | null
  leagueName?: string | null
  locationId?: string | null
  imageSource?: string | null
  updatedAt?: string | null
}

export type MeilisearchLineHit = {
  _id: string
  battleId: string
  battleName: string
  battleSlug?: string | null
  speaker: string
  text: string
  timestamp: number
  lineId: number
}

export type OmnisearchResults = {
  emcees: MeilisearchEmceeHit[]
  battles: MeilisearchBattleHit[]
  events: MeilisearchEventHit[]
  verses: MeilisearchLineHit[]
}
