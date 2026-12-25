import type { TranscriptRound } from '@battlerapph/data'
import { describe, expect, it } from 'vitest'

import { foldTranscript } from './transcript-fold'

function makeRounds(...rounds: number[][]): TranscriptRound[] {
  let id = 0
  return rounds.map((verseSizes, roundIndex) => ({
    key: `round-${roundIndex}`,
    headingId: `round-${roundIndex}-heading`,
    heading: `Round ${roundIndex + 1}`,
    roundNumber: roundIndex + 1,
    lineCount: verseSizes.reduce((sum, size) => sum + size, 0),
    verses: verseSizes.map((size, verseIndex) => ({
      key: `verse-${roundIndex}-${verseIndex}`,
      speaker: 'A',
      displayName: 'A',
      isEmcee: true,
      lines: Array.from({ length: size }, () => {
        id += 1
        return { id, timestamp: id, speaker: 'A', text: `line ${id}` }
      }),
    })),
  }))
}

function sizes(rounds: TranscriptRound[]) {
  return foldTranscript(rounds).rounds.map((round) =>
    round.verses.map((verse) => [verse.leadLines.length, verse.restLines.length]),
  )
}

describe('foldTranscript', () => {
  it('leaves a transcript of 60 lines whole', () => {
    const rounds = makeRounds([30, 30])
    expect(foldTranscript(rounds).isLong).toBe(false)
    expect(sizes(rounds)).toEqual([[[30, 0], [30, 0]]])
  })

  it('splits the verse that crosses the fold', () => {
    const rounds = makeRounds([25, 100, 10])
    expect(foldTranscript(rounds).isLong).toBe(true)
    expect(sizes(rounds)).toEqual([[[25, 0], [15, 85], [0, 10]]])
  })

  it('marks only the rounds that start after the fold', () => {
    const folded = foldTranscript(makeRounds([40], [30], [30]))
    expect(folded.rounds.map((round) => round.startsAfterFold)).toEqual([false, true, true])
  })

  it('keeps every line once and in order', () => {
    const rounds = makeRounds([7, 20], [90, 3], [50])
    const kept = foldTranscript(rounds)
      .rounds.flatMap((round) => round.verses)
      .flatMap((verse) => [...verse.leadLines, ...verse.restLines])
      .map((line) => line.id)
    expect(kept).toEqual(Array.from({ length: 170 }, (_, index) => index + 1))
  })
})
