import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import NProgress from 'nprogress'

const SHOW_AFTER_MS = 150

NProgress.configure({ showSpinner: false, trickleSpeed: 200, minimum: 0.1 })

export function NavigationProgress() {
  const isPending = useRouterState({ select: (state) => state.status === 'pending' })

  useEffect(() => {
    if (!isPending) {
      if (NProgress.isStarted()) NProgress.done()
      return
    }
    const timer = window.setTimeout(() => NProgress.start(), SHOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [isPending])

  return null
}
