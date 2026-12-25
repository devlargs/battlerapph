import { describe, expect, it } from 'vitest'

import {
  buildTranscriptOutline,
  isBareRoundMarker,
} from '../index'
import type { BattleLyricsVideo, LyricLine } from '../index'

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

function line(
  id: number,
  speaker: string,
  text: string,
  extra: Partial<LyricLine> = {},
): LyricLine {
  return { id, timestamp: id * 5, speaker, text, ...extra }
}

function flatten(video: BattleLyricsVideo) {
  return buildTranscriptOutline(video)
    .rounds.flatMap((round) => round.verses)
    .flatMap((verse) => verse.lines)
    .map((item) => item.id)
}

function expectedIds(video: BattleLyricsVideo) {
  return video.lines
    .filter((item) => !isBareRoundMarker(item.text))
    .map((item) => item.id)
}

describe('isBareRoundMarker', () => {
  it('matches a marker line that carries no other words', () => {
    expect(isBareRoundMarker('Round 1')).toBe(true)
    expect(isBareRoundMarker('  Round 2, ')).toBe(true)
  })

  it('keeps a marker line that also carries lyrics', () => {
    expect(isBareRoundMarker('Round 2, ang laban ay tapos na')).toBe(false)
    expect(isBareRoundMarker('Bumalik tayo sa round 1')).toBe(false)
  })
})

describe('buildTranscriptOutline coverage', () => {
  it('keeps every line when rounds come from the roundNumber field', () => {
    const video = makeVideo({
      lines: [
        line(0, 'Mhot', 'Bar one', { roundNumber: 1 }),
        line(1, 'Mhot', 'Bar two', { roundNumber: 1 }),
        line(2, 'Tipsy D', 'Bar three', { roundNumber: 1 }),
        line(3, 'Mhot', 'Bar four', { roundNumber: 2 }),
      ],
    })

    expect(flatten(video)).toEqual(expectedIds(video))
  })

  it('keeps host and unattributed lines that the watch navigation drops', () => {
    const video = makeVideo({
      lines: [
        line(0, 'SPEAKER 01', 'Host intro', { roundNumber: 1 }),
        line(1, 'Mhot', 'Bar one', { roundNumber: 1 }),
        line(2, 'UNKNOWN', 'Crowd noise bar', { roundNumber: 1 }),
        line(3, 'Unassigned', 'Stray bar', { roundNumber: 1 }),
        line(4, 'Tipsy D', 'Bar two', { roundNumber: 1 }),
      ],
    })

    expect(flatten(video)).toEqual([0, 1, 2, 3, 4])
  })

  it('never labels an anonymous speaker with a placeholder heading', () => {
    const video = makeVideo({
      lines: [
        line(0, 'UNKNOWN', 'Stray bar', { roundNumber: 1 }),
        line(1, 'Unassigned', 'Another stray', { roundNumber: 1 }),
      ],
    })

    const names = buildTranscriptOutline(video)
      .rounds.flatMap((round) => round.verses)
      .map((verse) => verse.displayName)

    expect(names).toEqual([null, null])
  })

  it('gives consecutive unidentified speakers one label that is not an emcee', () => {
    const video = makeVideo({
      lines: [
        line(0, 'SPEAKER 09', 'Host line'),
        line(1, 'SPEAKER 01', 'Crowd line'),
        line(2, 'Mhot', 'Bar one'),
        line(3, 'Anygma', 'Time!'),
        line(4, 'Tipsy D', 'Bar two'),
      ],
    })

    const verses = buildTranscriptOutline(video).rounds.flatMap((round) => round.verses)

    expect(verses.map((verse) => [verse.displayName, verse.isEmcee, verse.lines.length])).toEqual([
      ['Host / others', false, 2],
      ['Mhot', true, 1],
      ['Anygma', false, 1],
      ['Tipsy D', true, 1],
    ])
  })

  it('names the emcees behind the placeholders with the most lines', () => {
    const video = makeVideo({
      lines: [
        ...[0, 1, 2].map((id) => line(id, 'SPEAKER 06', 'Bar')),
        ...[3, 4].map((id) => line(id, 'SPEAKER 07', 'Bar')),
        line(5, 'SPEAKER 08', 'Judge'),
      ],
    })

    const verses = buildTranscriptOutline(video).rounds.flatMap((round) => round.verses)

    expect(verses.map((verse) => verse.displayName)).toEqual(['Mhot', 'Tipsy D', 'Host / others'])
  })

  it('names an emcee whose placeholder is usually the host', () => {
    const video = makeVideo({
      lines: [
        line(0, 'SPEAKER 00', 'Host'),
        ...[1, 2, 3].map((id) => line(id, 'SPEAKER 04', 'Bar')),
        ...[4, 5].map((id) => line(id, 'SPEAKER 05', 'Bar')),
      ],
    })

    const verses = buildTranscriptOutline(video).rounds.flatMap((round) => round.verses)

    expect(verses.map((verse) => verse.displayName)).toEqual(['Host / others', 'Mhot', 'Tipsy D'])
  })

  it('does not duplicate lines when a round number reappears later', () => {
    const video = makeVideo({
      lines: [
        line(0, 'Mhot', 'R1 first', { roundNumber: 1 }),
        line(1, 'Tipsy D', 'R2 middle', { roundNumber: 2 }),
        line(2, 'Mhot', 'R1 again', { roundNumber: 1 }),
      ],
    })

    expect(flatten(video)).toEqual([0, 1, 2])
    expect(buildTranscriptOutline(video).rounds).toHaveLength(3)
  })

  it('drops bare round markers but keeps markers carrying lyrics', () => {
    const video = makeVideo({
      lines: [
        line(0, 'Mhot', 'Round 1'),
        line(1, 'Mhot', 'Bar one'),
        line(2, 'Tipsy D', 'Round 2, ang laban'),
        line(3, 'Tipsy D', 'Bar two'),
      ],
    })

    expect(flatten(video)).toEqual([1, 2, 3])
    expect(flatten(video)).toEqual(expectedIds(video))
  })

  it('heads named sections by name', () => {
    const outline = buildTranscriptOutline(
      makeVideo({
        lines: [0, 1, 2, 1000, 1001].map((roundNumber, id) =>
          line(id, 'Mhot', 'Bar', { roundNumber }),
        ),
      }),
    )

    expect(outline.rounds.map((round) => round.heading)).toEqual([
      'Intro',
      'Round 1',
      'Round 2',
      'Judging',
      'Results',
    ])
  })

  it('falls back to a single section when there is no round signal', () => {
    const video = makeVideo({
      lines: [
        line(0, 'Mhot', 'Bar one'),
        line(1, 'Tipsy D', 'Bar two'),
      ],
    })

    const outline = buildTranscriptOutline(video)

    expect(outline.rounds).toHaveLength(1)
    expect(outline.rounds[0].heading).toBe('Transcript')
    expect(flatten(video)).toEqual([0, 1])
  })

  it('labels lines before the first text marker as an intro', () => {
    const video = makeVideo({
      lines: [
        line(0, 'SPEAKER 01', 'Welcome sa FlipTop'),
        line(1, 'Mhot', 'Round 1'),
        line(2, 'Mhot', 'Bar one'),
      ],
    })

    const outline = buildTranscriptOutline(video)

    expect(outline.rounds[0].heading).toBe('Intro')
    expect(outline.rounds[1].heading).toBe('Round 1')
    expect(flatten(video)).toEqual([0, 2])
  })

  it('reports a line count matching the rendered bars', () => {
    const video = makeVideo({
      lines: [
        line(0, 'Mhot', 'Round 1'),
        line(1, 'Mhot', 'Bar one'),
        line(2, 'Tipsy D', 'Bar two'),
      ],
    })

    expect(buildTranscriptOutline(video).lineCount).toBe(2)
  })
})
