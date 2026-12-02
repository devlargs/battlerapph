import { useEffect, useRef } from 'react'

import {
  findNearestMcLineIndex,
  findNextMcLineIndex,
  shouldSkipLineForMcFilter,
  type McFilter,
} from '#/lib/battle-lyrics/mc-filter'
import type { SpeakerMeta } from '#/lib/battle-lyrics/lyrics-structure'
import type { LyricLine } from '#/lib/battle-lyrics/types'

export function useMcFilterAutoSeek({
  lines,
  activeIndex,
  mcFilter,
  speakerMetaMap,
  onSeek,
}: {
  lines: LyricLine[]
  activeIndex: number
  mcFilter: McFilter
  speakerMetaMap: Map<string, SpeakerMeta>
  onSeek: (seconds: number) => void
}) {
  const lastSkipToIndexRef = useRef<number | null>(null)
  const prevMcFilterRef = useRef<McFilter>(mcFilter)

  useEffect(() => {
    if (mcFilter === 'all') {
      lastSkipToIndexRef.current = null
      prevMcFilterRef.current = mcFilter
      return
    }

    const line = lines[activeIndex]
    if (!line) return

    const filterChanged = prevMcFilterRef.current !== mcFilter
    prevMcFilterRef.current = mcFilter

    if (!shouldSkipLineForMcFilter(line, mcFilter, speakerMetaMap)) {
      if (!filterChanged) lastSkipToIndexRef.current = null
      return
    }

    const targetIndex = filterChanged
      ? findNearestMcLineIndex(lines, activeIndex, mcFilter, speakerMetaMap)
      : findNextMcLineIndex(lines, activeIndex, mcFilter, speakerMetaMap)

    if (targetIndex === null) return
    if (lastSkipToIndexRef.current === targetIndex) return

    lastSkipToIndexRef.current = targetIndex
    onSeek(lines[targetIndex].timestamp)
  }, [activeIndex, lines, mcFilter, onSeek, speakerMetaMap])
}
