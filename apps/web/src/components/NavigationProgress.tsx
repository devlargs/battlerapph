import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useIsFetching } from '@tanstack/react-query'

const SHOW_AFTER_MS = 150
const SETTLE_MS = 120
const FINISH_MS = 400

type BarState = 'hidden' | 'running' | 'finishing'

export function NavigationProgress() {
  const href = useRouterState({ select: (state) => state.location.href })
  const isRouterPending = useRouterState({
    select: (state) => state.status === 'pending',
  })
  const isFetching = useIsFetching() > 0
  const [isNavigating, setIsNavigating] = useState(false)
  const [bar, setBar] = useState<BarState>('hidden')
  const previousHref = useRef(href)

  useEffect(() => {
    if (previousHref.current === href) return
    previousHref.current = href
    setIsNavigating(true)
  }, [href])

  const isBusy = isRouterPending || isFetching

  useEffect(() => {
    if (!isNavigating || isBusy) return
    const timer = window.setTimeout(() => setIsNavigating(false), SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [isNavigating, isBusy])

  useEffect(() => {
    if (isNavigating) {
      const timer = window.setTimeout(() => setBar('running'), SHOW_AFTER_MS)
      return () => window.clearTimeout(timer)
    }
    setBar((current) => (current === 'running' ? 'finishing' : current))
    const timer = window.setTimeout(() => setBar('hidden'), FINISH_MS)
    return () => window.clearTimeout(timer)
  }, [isNavigating])

  if (bar === 'hidden') return null
  return <div className="navigation-progress" data-state={bar} aria-hidden="true" />
}
