import {
  isRoundMarker,
  shouldSkipLineForMcFilter,
  type LyricLine,
  type McFilter,
  type SpeakerMeta,
} from '@battlerapph/data'

const LONG_BREAK_SECONDS = 15
const LINE_SPOKEN_SECONDS = 8
const NEXT_LINE_LEAD_SECONDS = 3

export function findLineAfterBreak({
  lines,
  activeIndex,
  currentTime,
  mcFilter,
  speakerMetaMap,
}: {
  lines: LyricLine[]
  activeIndex: number | null
  currentTime: number
  mcFilter: McFilter
  speakerMetaMap: Map<string, SpeakerMeta>
}): number | null {
  if (activeIndex === null) return null

  const nextIndex = lines.findIndex(
    (line, index) =>
      index > activeIndex &&
      !isRoundMarker(line.text) &&
      !shouldSkipLineForMcFilter(line, mcFilter, speakerMetaMap),
  )
  if (nextIndex === -1) return null

  const lineStart = lines[activeIndex].timestamp
  const nextStart = lines[nextIndex].timestamp
  if (nextStart - lineStart < LONG_BREAK_SECONDS) return null
  if (currentTime < lineStart + LINE_SPOKEN_SECONDS) return null
  if (currentTime > nextStart - NEXT_LINE_LEAD_SECONDS) return null

  return nextIndex
}
