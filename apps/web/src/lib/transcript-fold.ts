import type { LyricLine, TranscriptRound, TranscriptVerse } from '@battlerapph/data'

export const FOLDED_LINE_COUNT = 40
export const LONGEST_UNFOLDED_TRANSCRIPT = 60

export type FoldedVerse = TranscriptVerse & {
  leadLines: LyricLine[]
  restLines: LyricLine[]
}

export type FoldedRound = Omit<TranscriptRound, 'verses'> & {
  startsAfterFold: boolean
  verses: FoldedVerse[]
}

export type FoldedTranscript = {
  isLong: boolean
  rounds: FoldedRound[]
}

export function foldTranscript(rounds: TranscriptRound[]): FoldedTranscript {
  const total = rounds.reduce((sum, round) => sum + round.lineCount, 0)
  const isLong = total > LONGEST_UNFOLDED_TRANSCRIPT
  let remaining = isLong ? FOLDED_LINE_COUNT : total

  const folded = rounds.map((round) => {
    const startsAfterFold = remaining === 0
    const verses = round.verses.map((verse) => {
      const leadLines = verse.lines.slice(0, remaining)
      const restLines = verse.lines.slice(leadLines.length)
      remaining -= leadLines.length
      return { ...verse, leadLines, restLines }
    })
    return { ...round, startsAfterFold, verses }
  })

  return { isLong, rounds: folded }
}
