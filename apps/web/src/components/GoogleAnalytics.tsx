import { useEffect } from 'react'
import { useRouterState } from '@tanstack/react-router'
import {
  googleAnalyticsId,
  googleTagBootstrap,
  googleTagSrc,
  trackPageView,
} from '#/lib/analytics'

export function GoogleAnalyticsScripts({ nonce }: { nonce?: string }) {
  if (!googleAnalyticsId) return null

  return (
    <>
      <script
        async
        nonce={nonce}
        suppressHydrationWarning
        src={googleTagSrc(googleAnalyticsId)}
      />
      <script
        nonce={nonce}
        suppressHydrationWarning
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
