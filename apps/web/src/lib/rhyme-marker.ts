import type { RhymeTextSegment } from '@battlerapph/data'

const MAX_SECONDS_PER_CHARACTER = 0.1
const POSITION_REPORT_SECONDS = 0.25

export type SpokenLine = {
  elapsed: number
  duration: number
  isPlaying: boolean
}

export function spokenLineAt({
  lines,
  index,
  currentTime,
  isPlaying,
}: {
  lines: { timestamp: number; text: string }[]
  index: number
  currentTime: number
  isPlaying: boolean
}): SpokenLine {
  const line = lines[index]
  const longest = line.text.length * MAX_SECONDS_PER_CHARACTER
  const untilNext = (lines[index + 1]?.timestamp ?? Infinity) - line.timestamp

  return {
    elapsed: currentTime - line.timestamp,
    duration: Math.max(0, Math.min(longest, untilNext)),
    isPlaying,
  }
}

export function rhymeMarkDelays(
  segments: RhymeTextSegment[],
  { elapsed, duration, isPlaying }: SpokenLine,
): (number | null)[] {
  const length = segments.reduce((total, { text }) => total + text.length, 0)
  const lookahead = isPlaying ? POSITION_REPORT_SECONDS : 0
  let position = 0

  return segments.map(({ type, text }) => {
    const wait = (duration * position) / length - elapsed
    position += text.length
    if (type === 'plain' || wait > lookahead) return null
    return Math.max(0, Math.round(wait * 1000))
  })
}
