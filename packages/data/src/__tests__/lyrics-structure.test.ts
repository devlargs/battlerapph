import { describe, expect, it } from 'vitest'

import {
  buildSpeakerMetaMap,
  getActiveLyricsContext,
  getSpeakerDisplayName,
  resolveBattleVoices,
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
        { id: 0, timestamp: 1, roundNumber: 1, speaker: 'SPEAKER 06', text: 'one' },
        { id: 1, timestamp: 2, roundNumber: 1, speaker: 'SPEAKER 06', text: 'two' },
        { id: 2, timestamp: 3, roundNumber: 1, speaker: 'SPEAKER 07', text: 'three' },
      ],
    })

    const map = buildSpeakerMetaMap(video)

    expect(map.get('SPEAKER 06')?.displayName).toBe('MC A')
    expect(map.get('SPEAKER 07')?.displayName).toBe('MC B')
  })
})

describe('speakers in a team battle', () => {
  const emcees = ['Abra', 'Loonie', 'Shehyee', 'Smugglaz']

  function namesFor(speakers: string[], artists = emcees) {
    const lines = speakers.map((speaker, id) => ({
      id,
      timestamp: id,
      roundNumber: 1,
      speaker,
      text: 'Bar',
    }))
    const voices = resolveBattleVoices(artists, lines)
    const map = buildSpeakerMetaMap(makeVideo({ artists: voices, lines }))
    return { voices, names: speakers.map((speaker) => map.get(speaker)?.displayName ?? null) }
  }

  it('names each side instead of guessing one emcee', () => {
    const { voices, names } = namesFor([
      'Anygma',
      'Shehyee/Smugglaz',
      'Shehyee/Smugglaz',
      'Loonie/Abra',
      'SPEAKER 03',
    ])

    expect(voices).toEqual(['Loonie/Abra', 'Shehyee/Smugglaz'])
    expect(names).toEqual([null, 'Shehyee/Smugglaz', 'Shehyee/Smugglaz', 'Loonie/Abra', null])
  })

  it('treats a side as the same whatever the member order and spacing', () => {
    expect(namesFor(['Loonie/Abra', 'abra / Loonie']).names).toEqual(['Loonie/Abra', 'Loonie/Abra'])
  })

  it('keeps a member who also has verses alone', () => {
    expect(namesFor(['Loonie/Abra', 'Loonie']).voices).toEqual([
      'Loonie/Abra',
      'Loonie',
      'Shehyee',
      'Smugglaz',
    ])
  })

  it('does not guess placeholders once a side or an emcee is identified', () => {
    expect(namesFor(['Loonie/Abra', 'SPEAKER 03']).names).toEqual(['Loonie/Abra', null])
    expect(namesFor(['Loonie', 'SPEAKER 03']).names).toEqual(['Loonie', null])
  })

  it('never renames a named speaker, but forgives spacing in an emcee name', () => {
    const oneOnOne = ['Ru', 'John Delo']

    expect(namesFor(['Johndelo', 'Judges'], oneOnOne).names).toEqual(['John Delo', null])
    expect(namesFor(['Ru', 'SPEAKER 02'], oneOnOne).names).toEqual(['Ru', 'John Delo'])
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
