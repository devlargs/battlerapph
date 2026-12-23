export type ReferenceLeaderboardEntry = {
  rank: number
  referenceCount: number
  label: string
  subtitle?: string | null
  emceeId?: string | null
  emceeSlug?: string | null
  eventId?: string | null
  eventSlug?: string | null
  leagueId?: string | null
  leagueSlug?: string | null
  battleId?: string | null
  battleSlug?: string | null
  lineId?: number | null
  lineUid?: string | null
  lineTimestamp?: number | null
  verseGroupId?: string | null
}

export type ReferenceLeaderboards = {
  referencedEmcees: ReferenceLeaderboardEntry[]
  referencedEvents: ReferenceLeaderboardEntry[]
  referencedLeagues: ReferenceLeaderboardEntry[]
  referencedLines: ReferenceLeaderboardEntry[]
  referencedVerseGroups: ReferenceLeaderboardEntry[]
  parodiedLines: ReferenceLeaderboardEntry[]
  parodiedVerseGroups: ReferenceLeaderboardEntry[]
}

