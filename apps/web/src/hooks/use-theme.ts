import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { STORAGE } from '#/constants/storage'
import { parseThemePreference, type ResolvedTheme, type ThemePreference } from '#/lib/theme'

export type { ResolvedTheme, ThemePreference }

const EVENT = 'brph:themechange'

function readPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'dark'
  try {
    return parseThemePreference(window.localStorage.getItem(STORAGE.theme))
  } catch {
    return 'dark'
  }
}

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === 'system' ? systemTheme() : preference
}

function applyTheme(preference: ThemePreference) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = resolveTheme(preference)
}

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined') return () => {}
  const media = window.matchMedia('(prefers-color-scheme: light)')
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  media.addEventListener('change', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
    media.removeEventListener('change', onChange)
  }
}

export function useTheme() {
  const preference = useSyncExternalStore(
    subscribe,
    readPreference,
    () => 'dark' as ThemePreference,
  )

  const resolved = useSyncExternalStore(
    subscribe,
    () => resolveTheme(readPreference()),
    () => 'dark' as ResolvedTheme,
  )

  useEffect(() => {
    applyTheme(preference)
  }, [preference, resolved])

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      window.localStorage.setItem(STORAGE.theme, next)
    } catch {
      /* private mode: the attribute below still applies for this session */
    }
    applyTheme(next)
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const toggle = useCallback(() => {
    setPreference(resolveTheme(readPreference()) === 'dark' ? 'light' : 'dark')
  }, [setPreference])

  return { preference, resolved, setPreference, toggle }
}
