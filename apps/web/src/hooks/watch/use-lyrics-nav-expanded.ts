import { useCallback, useEffect, useState } from 'react'

import { getWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

const STORAGE_KEY = 'battlerap-lyrics-nav-expanded'

export function useLyricsNavExpanded() {
  const [isExpanded, setIsExpandedState] = useState(false)

  useEffect(() => {
    void getWatchStorage<boolean>(STORAGE_KEY).then((result) => {
      if (typeof result[STORAGE_KEY] === 'boolean') {
        setIsExpandedState(result[STORAGE_KEY])
      }
    })
  }, [])

  const setIsExpanded = useCallback((next: boolean) => {
    setIsExpandedState(next)
    void setWatchStorage(STORAGE_KEY, next)
  }, [])

  const toggleExpanded = useCallback(() => {
    setIsExpandedState((current) => {
      const next = !current
      void setWatchStorage(STORAGE_KEY, next)
      return next
    })
  }, [])

  return { isExpanded, setIsExpanded, toggleExpanded }
}
