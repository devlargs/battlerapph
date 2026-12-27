import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import {
  googleAnalyticsId,
  googleTagBootstrap,
  isAnalyticsOn,
  loadGoogleTagAfterPage,
  trackPageView,
} from '#/lib/analytics'

export function GoogleAnalyticsBootstrap({ nonce }: { nonce?: string }) {
  if (!googleAnalyticsId) return null

  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: googleTagBootstrap(googleAnalyticsId),
      }}
    />
  )
}

export function GoogleAnalytics() {
  const href = useRouterState({ select: (state) => state.location.href })

  useEffect(() => {
    if (googleAnalyticsId && isAnalyticsOn()) {
      return loadGoogleTagAfterPage(googleAnalyticsId)
    }
  }, [])

  useEffect(() => {
    trackPageView(href)
  }, [href])

  return null
}
