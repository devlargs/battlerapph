export type LyricLine = {
  id: number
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

export type BattleLyricsVideo = {
  title: string
  artists: string[]
  lines: LyricLine[]
  verseGroups: VerseGroup[]
  rhymeTags?: LineRhymeTag[]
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
  createdAt: number
}
