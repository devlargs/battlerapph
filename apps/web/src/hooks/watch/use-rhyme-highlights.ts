import { useCallback, useEffect, useState } from 'react'

import { getWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

const STORAGE_KEY = 'battlerap-show-rhyme-highlights'
export const DEFAULT_SHOW_RHYME_HIGHLIGHTS = true

export function useRhymeHighlights() {
  const [showRhymeHighlights, setShowRhymeHighlightsState] = useState(
    DEFAULT_SHOW_RHYME_HIGHLIGHTS,
  )

  useEffect(() => {
    void getWatchStorage<boolean>(STORAGE_KEY).then((result) => {
      const stored = result[STORAGE_KEY]
      if (typeof stored === 'boolean') {
        setShowRhymeHighlightsState(stored)
      }
    })
  }, [])

  const setShowRhymeHighlights = useCallback((next: boolean) => {
    setShowRhymeHighlightsState(next)
    void setWatchStorage(STORAGE_KEY, next)
  }, [])

  return { showRhymeHighlights, setShowRhymeHighlights }
}
