import { env } from '#/lib/env'

declare global {
  interface Window {
    dataLayer?: Array<unknown>
    gtag?: (...args: Array<unknown>) => void
  }
}

export const googleAnalyticsId = env.googleAnalyticsId?.trim() || undefined

export const isAnalyticsConfigured = Boolean(googleAnalyticsId)

export function googleTagBootstrap(measurementId: string): string {
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(
    measurementId,
  )},{send_page_view:false});`
}

export function googleTagSrc(measurementId: string): string {
  return `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
    measurementId,
  )}`
}

function pushGtag(...args: Array<unknown>): void {
  if (!isAnalyticsConfigured || typeof window === 'undefined') return
  if (typeof window.gtag === 'function') {
    window.gtag(...args)
    return
  }
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push(args)
}

export function trackPageView(path: string): void {
  if (!isAnalyticsConfigured || typeof window === 'undefined') return
  pushGtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
    send_to: googleAnalyticsId,
  })
}

export function trackEvent(
  name: string,
  params?: Record<string, unknown>,
): void {
  pushGtag('event', name, params)
}
