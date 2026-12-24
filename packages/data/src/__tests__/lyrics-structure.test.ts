import { describe, expect, it } from 'vitest'

import {
  buildSpeakerMetaMap,
  getActiveLyricsContext,
  getSpeakerDisplayName,
  groupLinesIntoRounds,
} from '../index'
import type { BattleLyricsVideo } from '../index'

function makeVideo(
  overrides: Partial<BattleLyricsVideo> = {},
): BattleLyricsVideo {
  return {
    title: 'Tipsy D vs Mhot',
    artists: ['Mhot', 'Tipsy D'],
    lines: [],
    verseGroups: [],
    rhymeTags: [],
    ...overrides,
  }
}

describe('buildSpeakerMetaMap', () => {
  it('matches speakers to artists by name even when line counts differ', () => {
    const video = makeVideo({
      lines: [
        { id: 0, timestamp: 412, roundNumber: 1, speaker: 'Tipsy D', text: 'Yo, dinig!' },
        { id: 1, timestamp: 415, roundNumber: 1, speaker: 'Tipsy D', text: 'Yo!' },
        { id: 2, timestamp: 420, roundNumber: 1, speaker: 'Mhot', text: 'Reply' },
      ],
    })

    const map = buildSpeakerMetaMap(video)

    expect(getSpeakerDisplayName('Tipsy D', map)).toBe('Tipsy D')
    expect(getSpeakerDisplayName('Mhot', map)).toBe('Mhot')
    expect(map.get('Tipsy D')?.mcIndex).toBe(1)
    expect(map.get('Mhot')?.mcIndex).toBe(0)
  })

  it('falls back to ranked slots for opaque speaker codes', () => {
    const video = makeVideo({
      artists: ['MC A', 'MC B'],
      lines: [
        { id: 0, timestamp: 1, roundNumber: 1, speaker: 'TRACK A', text: 'one' },
        { id: 1, timestamp: 2, roundNumber: 1, speaker: 'TRACK A', text: 'two' },
        { id: 2, timestamp: 3, roundNumber: 1, speaker: 'TRACK B', text: 'three' },
      ],
    })

    const map = buildSpeakerMetaMap(video)

    expect(map.get('TRACK A')?.displayName).toBe('MC A')
    expect(map.get('TRACK B')?.displayName).toBe('MC B')
  })
})

describe('groupLinesIntoRounds', () => {
  it('labels named sections by name', () => {
    const video = makeVideo({
      lines: [0, 1, 1000, 1001].map((roundNumber, id) => ({
        id,
        timestamp: id,
        roundNumber,
        speaker: 'Mhot',
        text: 'Bar',
      })),
    })

    expect(groupLinesIntoRounds(video).map((round) => round.label)).toEqual([
      'Intro',
      'R1',
      'Judging',
      'Results',
    ])
  })

  it('tracks contiguous speaker runs for navigation context', () => {
    const video = makeVideo({
      lines: [
        { id: 0, timestamp: 1, roundNumber: 1, speaker: 'Mhot', text: 'open' },
        { id: 1, timestamp: 2, roundNumber: 1, speaker: 'Tipsy D', text: 'reply' },
        { id: 2, timestamp: 3, roundNumber: 1, speaker: 'Mhot', text: 'again' },
      ],
    })

    const rounds = groupLinesIntoRounds(video)
    const speakers = rounds[0]?.speakers ?? []

    expect(speakers).toHaveLength(3)
    expect(speakers.map((section) => section.speaker)).toEqual([
      'Mhot',
      'Tipsy D',
      'Mhot',
    ])

    const activeContext = getActiveLyricsContext(rounds, video.lines, 1)
    expect(activeContext?.speaker.speaker).toBe('Tipsy D')
    expect(activeContext?.speaker.displayName).toBe('Tipsy D')
  })
})
