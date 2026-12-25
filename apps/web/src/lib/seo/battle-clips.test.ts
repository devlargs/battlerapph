import type { BattleLyricsVideo, LyricLine } from '@battlerapph/data'
import { describe, expect, it } from 'vitest'
import { battleClips } from './battle-clips'

type Turn = [speaker: string, lines: number, roundNumber?: number]

function video(turns: Turn[]): BattleLyricsVideo {
  const lines: LyricLine[] = turns.flatMap(([speaker, count, roundNumber]) =>
    Array.from({ length: count }, () => ({ speaker, roundNumber: roundNumber ?? null })),
  ).map((line, id) => ({ ...line, id, timestamp: id * 2 + 0.6, text: 'Bar' }))
  return { title: 'Damsa vs Towpher', artists: ['Damsa', 'Towpher'], lines, verseGroups: [] }
}

describe('battleClips', () => {
  it('starts each numbered round at its first emcee line', () => {
    const clips = battleClips(
      video([['SPEAKER 09', 3, 1], ['Damsa', 10, 1], ['Towpher', 10, 1], ['Damsa', 10, 2], ['Damsa', 5, 1]]),
    )
    expect(clips).toEqual([
      { label: 'Round 1', startSeconds: 6 },
      { label: 'Round 2', startSeconds: 46 },
    ])
  })

  it('gives no clip to the intro, judging or results', () => {
    const clips = battleClips(
      video([['Damsa', 3, 0], ['Damsa', 10, 1], ['Towpher', 10, 2], ['Damsa', 3, 1000], ['Towpher', 2, 1001]]),
    )
    expect(clips.map((clip) => clip.label)).toEqual(['Round 1', 'Round 2'])
  })

  it('gives a clip per emcee verse when no round is recorded', () => {
    const clips = battleClips(video([['SPEAKER 09', 4], ['SPEAKER 06', 12], ['SPEAKER 07', 10], ['SPEAKER 06', 9]]))
    expect(clips).toEqual([
      { label: 'Verse 1', startSeconds: 8 },
      { label: 'Verse 2', startSeconds: 32 },
      { label: 'Verse 3', startSeconds: 52 },
    ])
  })

  it('does not start a clip at an interjection or after one', () => {
    const clips = battleClips(video([['Damsa', 10], ['Towpher', 2], ['Damsa', 10], ['Towpher', 10]]))
    expect(clips.map((clip) => clip.startSeconds)).toEqual([0, 44])
  })

  it('falls back to verses when only one round is numbered', () => {
    const clips = battleClips(video([['Damsa', 10, 1], ['Towpher', 10], ['Damsa', 10]]))
    expect(clips.map((clip) => clip.label)).toEqual(['Verse 1', 'Verse 2', 'Verse 3'])
  })

  it('is empty when there would be only one clip', () => {
    expect(battleClips(video([['Damsa', 30]]))).toEqual([])
  })

  it('stops at ten clips', () => {
    const turns = Array.from({ length: 14 }, (_, index): Turn => [index % 2 ? 'Damsa' : 'Towpher', 8])
    expect(battleClips(video(turns))).toHaveLength(10)
  })
})
