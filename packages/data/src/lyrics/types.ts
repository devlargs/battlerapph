export type LineNoteKind = 'slang' | 'reference' | 'translation'

export interface LineNote {
  kind: LineNoteKind
  text: string
}

export type LyricLine = {
  id: number
  note?: LineNote
  uid?: string | null
  timestamp: number
  roundNumber?: number | null
  speaker: string
  text: string
}

export type RhymeSyllable = {
  word: string
  color: string
  start: number
  end: number
}

export type LineRhymeTag = {
  id: string
  lineId: number
  syllables: RhymeSyllable[]
}

export type VerseGroup = {
  id: string
  roundNumber: number
  speaker: string
  startLineId: number
  endLineId: number
  label?: string
  explanation?: string
  techniques?: string[]
}

export type VerseReferenceScope = 'line' | 'verse-group' | 'highlight'

export type VerseReferenceKind =
  | 'line-reference'
  | 'line-parody'
  | 'line-verse-group'
  | 'verse-group-parody'
  | 'highlight-emcee'
  | 'highlight-league'
  | 'highlight-battle'
  | 'highlight-event'
  | 'highlight-verse-group'
  | 'external'

export type VerseReference = {
  id: string
  scope: VerseReferenceScope
  kind: VerseReferenceKind
  lineId?: number
  lineUid?: string
  verseGroupId?: string
  start?: number
  end?: number
  targetLineId?: number
  targetLineUid?: string
  targetVerseGroupId?: string
  targetEmceeId?: string
  targetEmceeSlug?: string
  targetLeagueId?: string
  targetLeagueSlug?: string
  targetBattleId?: string
  targetBattleSlug?: string
  linkBattleId?: string
  targetTimestamp?: number
  targetLineText?: string
  linkBattleName?: string
  targetEventId?: string
  targetEventSlug?: string
  externalLabel?: string
  externalUrl?: string
}

export type BattleLyricsVideo = {
  title: string
  artists: string[]
  lines: LyricLine[]
  verseGroups: VerseGroup[]
  rhymeTags?: LineRhymeTag[]
  references?: VerseReference[]
}

export type BattleLyricsData = {
  youtubeId: string
  video: BattleLyricsVideo
}

export type LineAnnotation = {
  id: string
  lineId: number
  start: number
  end: number
  body: string
  author?: string
  authorId?: string
  createdAt: number
}
