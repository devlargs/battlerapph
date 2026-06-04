import { useCallback, useEffect, useState } from 'react'

import type { McFilter } from '#/lib/battle-lyrics/mc-filter'
import { getWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

const STORAGE_KEY = 'battlerap-mc-filter'
export const DEFAULT_MC_FILTER: McFilter = 'all'

function parseStoredMcFilter(value: unknown, artistCount: number): McFilter {
  if (value === 'all') return 'all'
  if (typeof value === 'number' && value >= 0 && value < artistCount) {
    return value
  }
  return DEFAULT_MC_FILTER
}

export function useMcFilter(artistCount: number) {
  const [mcFilter, setMcFilterState] = useState<McFilter>(DEFAULT_MC_FILTER)

  useEffect(() => {
    void getWatchStorage<McFilter>(STORAGE_KEY).then((result) => {
      setMcFilterState(parseStoredMcFilter(result[STORAGE_KEY], artistCount))
    })
  }, [artistCount])

  const setMcFilter = useCallback(
    (next: McFilter) => {
      const clamped =
        typeof next === 'number' && (next < 0 || next >= artistCount)
          ? DEFAULT_MC_FILTER
          : next
      setMcFilterState(clamped)
      void setWatchStorage(STORAGE_KEY, clamped)
    },
    [artistCount],
  )

  return { mcFilter, setMcFilter }
}
