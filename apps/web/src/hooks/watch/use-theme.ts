import { useCallback, useEffect, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'

import { getWatchStorage, readWatchStorage, setWatchStorage } from '#/hooks/watch/use-watch-storage'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'battlerap-theme'

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

export function useTheme(defaultTheme: Theme = 'light') {
  const isHydrated = useHydrated()
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = isHydrated ? readWatchStorage<string>(STORAGE_KEY) : undefined
    return isTheme(stored) ? stored : defaultTheme
  })

  useEffect(() => {
    void getWatchStorage<string>(STORAGE_KEY).then((result) => {
      const stored = result[STORAGE_KEY]
      if (isTheme(stored)) {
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
