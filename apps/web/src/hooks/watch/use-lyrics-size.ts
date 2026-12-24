import { useCallback, useEffect, useState } from 'react'

import { getWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

const STORAGE_KEY = 'battlerap-lyrics-size'
export const DEFAULT_LYRICS_SIZE = 100
export const MIN_LYRICS_SIZE = 85
export const MAX_LYRICS_SIZE = 160

function clampSize(value: number) {
  return Math.min(MAX_LYRICS_SIZE, Math.max(MIN_LYRICS_SIZE, value))
}

export function useLyricsSize() {
  const [fontScale, setFontScaleState] = useState(DEFAULT_LYRICS_SIZE)

  useEffect(() => {
    void getWatchStorage<number>(STORAGE_KEY).then((result) => {
      const stored = result[STORAGE_KEY]
      if (typeof stored === 'number' && Number.isFinite(stored)) {
        setFontScaleState(clampSize(stored))
      }
    })
  }, [])

  const setFontScale = useCallback((next: number) => {
    const clamped = clampSize(next)
    setFontScaleState(clamped)
    void setWatchStorage(STORAGE_KEY, clamped)
  }, [])

  return { fontScale, setFontScale }
}
