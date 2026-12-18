import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useIsFetching } from '@tanstack/react-query'
import NProgress from 'nprogress'

const SHOW_AFTER_MS = 150
const SETTLE_MS = 120

NProgress.configure({ showSpinner: false, trickleSpeed: 200, minimum: 0.1 })

export function NavigationProgress() {
  const href = useRouterState({ select: (state) => state.location.href })
  const isRouterPending = useRouterState({
    select: (state) => state.status === 'pending',
  })
  const isFetching = useIsFetching() > 0
  const [isNavigating, setIsNavigating] = useState(false)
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
    if (!isNavigating) {
      if (NProgress.isStarted()) NProgress.done()
      return
    }
    const timer = window.setTimeout(() => NProgress.start(), SHOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [isNavigating])

  return null
}
