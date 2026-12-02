import { useCallback, useEffect, useState } from 'react'

import { getWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

export type LyricsViewMode = 'synced' | 'plain'

const STORAGE_KEY = 'battlerap-lyrics-view-mode'
export const DEFAULT_LYRICS_VIEW_MODE: LyricsViewMode = 'synced'

export function useLyricsViewMode() {
  const [viewMode, setViewModeState] =
    useState<LyricsViewMode>(DEFAULT_LYRICS_VIEW_MODE)

  useEffect(() => {
    void getWatchStorage<string>(STORAGE_KEY).then((result) => {
      const stored = result[STORAGE_KEY]
      if (stored === 'synced' || stored === 'plain') {
        setViewModeState(stored)
      }
    })
  }, [])

  const setViewMode = useCallback((next: LyricsViewMode) => {
    setViewModeState(next)
    void setWatchStorage(STORAGE_KEY, next)
  }, [])

  return { viewMode, setViewMode }
}
