import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import {
  googleAnalyticsId,
  googleTagBootstrap,
  googleTagSrc,
  trackPageView,
} from '#/lib/analytics'

export function GoogleAnalyticsScripts() {
  if (!googleAnalyticsId) return null

  return (
    <>
      <script async src={googleTagSrc(googleAnalyticsId)} />
      <script
        dangerouslySetInnerHTML={{
          __html: googleTagBootstrap(googleAnalyticsId),
        }}
      />
    </>
  )
}

export function GoogleAnalyticsPageViews() {
  const href = useRouterState({ select: (state) => state.location.href })

  useEffect(() => {
    trackPageView(href)
  }, [href])

  return null
}
