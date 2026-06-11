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

export const REFERENCE_LEADERBOARDS_QUERY = `
query referenceLeaderboards($limit: Int) {
  referenceLeaderboards(limit: $limit) {
    referencedEmcees {
      rank
      referenceCount
      label
      subtitle
      emceeId
      emceeSlug
    }
    referencedEvents {
      rank
      referenceCount
      label
      subtitle
      eventId
      eventSlug
    }
    referencedLeagues {
      rank
      referenceCount
      label
      subtitle
      leagueId
      leagueSlug
    }
    referencedLines {
      rank
      referenceCount
      label
      subtitle
      battleId
      battleSlug
      lineId
      lineTimestamp
    }
    referencedVerseGroups {
      rank
      referenceCount
      label
      subtitle
      battleId
      battleSlug
      verseGroupId
      lineTimestamp
    }
    parodiedLines {
      rank
      referenceCount
      label
      subtitle
      battleId
      battleSlug
      lineId
      lineTimestamp
    }
    parodiedVerseGroups {
      rank
      referenceCount
      label
      subtitle
      battleId
      battleSlug
      verseGroupId
      lineTimestamp
    }
  }
}
`
