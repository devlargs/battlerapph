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

export function getLineFontSize(
  distance: number,
  isActive: boolean,
  fontScale: number,
): string {
  const scale = fontScale / 100
  let baseRem: number

  if (isActive) {
    baseRem = 2.75
  } else if (distance === 1) {
    baseRem = 1.75
  } else if (distance === 2) {
    baseRem = 1.5
  } else {
    baseRem = 1.25
  }

  return `${(baseRem * scale).toFixed(3)}rem`
}

export function getTimestampFontSize(
  isActive: boolean,
  fontScale: number,
): string {
  const scale = fontScale / 100
  const baseRem = isActive ? 1 : 0.875
  return `${(baseRem * scale).toFixed(3)}rem`
}

export function getLineTypographyClasses(distance: number, isActive: boolean) {
  if (isActive) {
    return 'font-bold leading-[1.1] tracking-[-0.025em]'
  }

  if (distance === 1) {
    return 'font-semibold leading-snug tracking-[-0.015em]'
  }

  return 'font-medium leading-snug'
}

export function getTimestampTypographyClasses(isActive: boolean) {
  return isActive ? 'mb-2 block font-mono font-medium' : 'mb-2 block font-mono'
}

export function getPlainLineFontSize(fontScale: number): string {
  const scale = fontScale / 100
  return `${(1.125 * scale).toFixed(3)}rem`
}

export function getPlainTimestampFontSize(fontScale: number): string {
  const scale = fontScale / 100
  return `${(0.875 * scale).toFixed(3)}rem`
}
