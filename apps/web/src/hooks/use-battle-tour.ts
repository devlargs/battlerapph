import { useCallback, useEffect, useState } from 'react'
import { STORAGE } from '#/constants/storage'

export const BATTLE_TOUR_DELAY_MS = 1000

const DISMISSED = 'true'

function isDismissed() {
  try {
    return (
      window.localStorage.getItem(STORAGE.battleTour) === DISMISSED ||
      window.sessionStorage.getItem(STORAGE.battleTour) === DISMISSED
    )
  } catch {
    return true
  }
}

function remember(area: 'localStorage' | 'sessionStorage') {
  try {
    window[area].setItem(STORAGE.battleTour, DISMISSED)
  } catch {
    return
  }
}

function canOpen() {
  return !window.location.hash && !document.querySelector('[role="dialog"]') && !isDismissed()
}

export function useBattleTour(battleId: string) {
  const [openFor, setOpenFor] = useState<string | null>(null)

  useEffect(() => {
    if (isDismissed()) return
    const timer = setTimeout(() => {
      if (canOpen()) setOpenFor(battleId)
    }, BATTLE_TOUR_DELAY_MS)
    return () => {
      clearTimeout(timer)
      setOpenFor(null)
    }
  }, [battleId])

  const skip = useCallback(() => {
    remember('sessionStorage')
    setOpenFor(null)
  }, [])

  const dismissForGood = useCallback(() => {
    remember('localStorage')
    remember('sessionStorage')
    setOpenFor(null)
  }, [])

  return { isOpen: openFor === battleId, skip, dismissForGood }
}
