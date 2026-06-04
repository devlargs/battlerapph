export type {
  BattleLyricsData,
  BattleLyricsVideo as BattleVideo,
  LineRhymeTag,
  LyricLine,
  RhymeSyllable,
  VerseGroup,
} from '#/lib/battle-lyrics/types'

export type LineNoteKind = 'slang' | 'reference' | 'translation'

export interface LineNote {
  kind: LineNoteKind
  text: string
}

export type { LineAnnotation as Annotation } from '#/lib/battle-lyrics/types'
