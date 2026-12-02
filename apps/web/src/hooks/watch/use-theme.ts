import { useCallback, useEffect, useState } from 'react'

import { getWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'battlerap-theme'

export function useTheme(defaultTheme: Theme = 'light') {
  const [theme, setThemeState] = useState<Theme>(defaultTheme)

  useEffect(() => {
    void getWatchStorage<string>(STORAGE_KEY).then((result) => {
      const stored = result[STORAGE_KEY]
      if (stored === 'light' || stored === 'dark') {
        setThemeState(stored)
      }
    })
  }, [defaultTheme])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    void setWatchStorage(STORAGE_KEY, next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      void setWatchStorage(STORAGE_KEY, next)
      return next
    })
  }, [])

  return { theme, setTheme, toggleTheme }
}
