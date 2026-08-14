import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { STORAGE } from '#/constants/storage'

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

const EVENT = 'brph:themechange'

function readPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system'
  try {
    const raw = window.localStorage.getItem(STORAGE.theme)
    return raw === 'light' || raw === 'dark' ? raw : 'system'
  } catch {
    return 'system'
  }
}

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark'
  // Falls back to dark when the OS gives no signal.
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

/**
 * Theme preference, persisted to localStorage and mirrored onto
 * `<html data-theme>`. The initial paint is handled by the inline script in
 * routes/__root.tsx — this hook only takes over once React hydrates, so there
 * is no flash of the wrong theme.
 *
 * SSR renders `dark` (the documented fallback) to keep markup deterministic.
 */
export function useTheme() {
  const preference = useSyncExternalStore(
    subscribe,
    readPreference,
    () => 'system' as ThemePreference,
  )

  const resolved = useSyncExternalStore(
    subscribe,
    () => resolveTheme(readPreference()),
    () => 'dark' as ResolvedTheme,
  )

  // Keep the attribute in sync when the OS preference changes under 'system'.
  useEffect(() => {
    applyTheme(preference)
  }, [preference, resolved])

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      if (next === 'system') {
        window.localStorage.removeItem(STORAGE.theme)
      } else {
        window.localStorage.setItem(STORAGE.theme, next)
      }
    } catch {
      /* private mode — the attribute below still applies for this session */
    }
    applyTheme(next)
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const toggle = useCallback(() => {
    setPreference(resolveTheme(readPreference()) === 'dark' ? 'light' : 'dark')
  }, [setPreference])

  return { preference, resolved, setPreference, toggle }
}
