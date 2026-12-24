import {
  type BattleLyricsVideo,
  buildSpeakerMetaMap,
  groupLinesIntoRounds,
  type LyricLine,
} from '@battlerapph/data'
import { isNumberedRound, battleRoundName } from '@battlerapph/utils'

export type BattleClip = { label: string; startSeconds: number }

const MAX_CLIPS = 10
const MIN_VERSE_LINES = 8

function roundClips(video: BattleLyricsVideo): BattleClip[] {
  const seen = new Set<number>()

  return groupLinesIntoRounds(video).flatMap((round) => {
    if (!isNumberedRound(round.roundNumber)) return []
    const opening =
      round.speakers.find((section) => section.mcIndex !== null) ?? round.speakers[0]
    const firstLine = opening?.lines[0]
    if (!firstLine || seen.has(round.roundNumber)) return []
    seen.add(round.roundNumber)
    return [{ label: battleRoundName(round.roundNumber), startSeconds: firstLine.timestamp }]
  })
}

function emceeTurns(video: BattleLyricsVideo) {
  const speakers = buildSpeakerMetaMap(video)
  const turns: Array<{ emcee: number; lines: LyricLine[] }> = []

  for (const line of video.lines) {
    const emcee = speakers.get(line.speaker)?.mcIndex
    if (emcee === undefined) continue
    const last = turns.at(-1)
    if (last?.emcee === emcee) last.lines.push(line)
    else turns.push({ emcee, lines: [line] })
  }

  return turns
}

function verseClips(video: BattleLyricsVideo): BattleClip[] {
  return emceeTurns(video)
    .filter((turn) => turn.lines.length >= MIN_VERSE_LINES)
    .filter((turn, index, verses) => turn.emcee !== verses[index - 1]?.emcee)
    .map((turn, index) => ({
      label: `Verse ${index + 1}`,
      startSeconds: turn.lines[0].timestamp,
    }))
}

function inTimeOrder(clips: BattleClip[]): BattleClip[] {
  const starts = new Set<number>()

  return clips
    .map((clip) => ({ ...clip, startSeconds: Math.max(0, Math.floor(clip.startSeconds)) }))
    .sort((a, b) => a.startSeconds - b.startSeconds)
    .filter((clip) => !starts.has(clip.startSeconds) && starts.add(clip.startSeconds))
    .slice(0, MAX_CLIPS)
}

export function battleClips(video: BattleLyricsVideo): BattleClip[] {
  const rounds = inTimeOrder(roundClips(video))
  if (rounds.length > 1) return rounds

  const verses = inTimeOrder(verseClips(video))
  return verses.length > 1 ? verses : []
}
