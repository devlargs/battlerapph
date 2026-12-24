import { battleRoundName } from '@battlerapph/utils'
import {
  buildSpeakerMetaMap,
  getRoundNumberFromLine,
} from './lyrics-structure'
import type { BattleLyricsVideo, LyricLine } from './types'

const BARE_ROUND_MARKER = /^round\s+\d+\s*[,.:\u2013-]?\s*$/i
const ANONYMOUS_SPEAKERS = new Set(['UNKNOWN', 'Unassigned'])
const PLACEHOLDER_SPEAKER = /^SPEAKER\s+\d+$/i

export const UNIDENTIFIED_SPEAKER_LABEL = 'Host / others'

export type TranscriptVerse = {
  key: string
  speaker: string
  displayName: string | null
  isEmcee: boolean
  lines: LyricLine[]
}

export type TranscriptRound = {
  key: string
  headingId: string
  heading: string
  roundNumber: number | null
  verses: TranscriptVerse[]
  lineCount: number
}

export type TranscriptOutline = {
  rounds: TranscriptRound[]
  lineCount: number
}

type Segment = {
  roundNumber: number | null
  lines: LyricLine[]
}

export function isBareRoundMarker(text: string): boolean {
  return BARE_ROUND_MARKER.test(text.trim())
}

function segmentByRoundNumberField(lines: LyricLine[]): Segment[] | null {
  if (!lines.some((line) => line.roundNumber != null)) return null

  const segments: Segment[] = []
  let carried: number | null = null

  for (const line of lines) {
    const roundNumber: number = line.roundNumber ?? carried ?? 1
    const last = segments.at(-1)

    if (!last || carried !== roundNumber) {
      segments.push({ roundNumber, lines: [line] })
    } else {
      last.lines.push(line)
    }

    carried = roundNumber
  }

  return segments
}

function segmentByTextMarkers(lines: LyricLine[]): Segment[] {
  const segments: Segment[] = []

  for (const line of lines) {
    const marker = getRoundNumberFromLine(line.text)

    if (marker !== null || segments.length === 0) {
      segments.push({
        roundNumber: marker,
        lines: [line],
      })
      continue
    }

    segments.at(-1)!.lines.push(line)
  }

  return segments
}

function resolveSpeaker(
  speaker: string,
  metaMap: ReturnType<typeof buildSpeakerMetaMap>,
): Pick<TranscriptVerse, 'displayName' | 'isEmcee'> {
  const emcee = metaMap.get(speaker)?.displayName
  if (emcee) return { displayName: emcee, isEmcee: true }
  if (ANONYMOUS_SPEAKERS.has(speaker)) return { displayName: null, isEmcee: false }
  if (PLACEHOLDER_SPEAKER.test(speaker.trim())) {
    return { displayName: UNIDENTIFIED_SPEAKER_LABEL, isEmcee: false }
  }
  return { displayName: speaker.trim() || null, isEmcee: false }
}

function groupConsecutiveBySpeaker(
  lines: LyricLine[],
  roundIndex: number,
  metaMap: ReturnType<typeof buildSpeakerMetaMap>,
): TranscriptVerse[] {
  const verses: TranscriptVerse[] = []

  for (const line of lines) {
    const last = verses.at(-1)
    const { displayName, isEmcee } = resolveSpeaker(line.speaker, metaMap)
    const continues =
      last?.speaker === line.speaker ||
      (last?.displayName === UNIDENTIFIED_SPEAKER_LABEL &&
        displayName === UNIDENTIFIED_SPEAKER_LABEL)

    if (last && continues) {
      last.lines.push(line)
      continue
    }

    verses.push({
      key: `verse-${roundIndex}-${verses.length}`,
      speaker: line.speaker,
      displayName,
      isEmcee,
      lines: [line],
    })
  }

  return verses
}

export function buildTranscriptOutline(
  video: BattleLyricsVideo,
): TranscriptOutline {
  const metaMap = buildSpeakerMetaMap(video)
  const segments =
    segmentByRoundNumberField(video.lines) ?? segmentByTextMarkers(video.lines)

  const rounds: TranscriptRound[] = []
  let lineCount = 0

  segments.forEach((segment, index) => {
    const lines = segment.lines.filter((line) => !isBareRoundMarker(line.text))
    if (lines.length === 0) return

    const roundNumber =
      segment.roundNumber ?? getRoundNumberFromLine(segment.lines[0].text)

    const key = `round-${index}-${roundNumber ?? 'x'}`
    const heading =
      roundNumber !== null
        ? battleRoundName(roundNumber)
        : index === 0 && segments.length > 1
          ? 'Intro'
          : 'Transcript'

    rounds.push({
      key,
      headingId: `${key}-heading`,
      heading,
      roundNumber,
      verses: groupConsecutiveBySpeaker(lines, index, metaMap),
      lineCount: lines.length,
    })

    lineCount += lines.length
  })

  return { rounds, lineCount }
}
