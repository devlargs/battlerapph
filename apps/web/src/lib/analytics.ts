import { INDEXABLE } from '#/config/site'
import { env } from '#/lib/env'

declare global {
  interface Window {
    dataLayer?: Array<unknown>
    gtag?: (...args: Array<unknown>) => void
  }
}

export function liveAnalyticsId(
  measurementId: string | undefined,
  isLiveSite: boolean,
): string | undefined {
  return isLiveSite ? measurementId?.trim() || undefined : undefined
}

export function isLocalHost(hostname: string): boolean {
  return /^(?:(?:.+\.)?localhost|127\.0\.0\.1|\[::1\])$/i.test(hostname)
}

export const googleAnalyticsId = liveAnalyticsId(
  env.googleAnalyticsId,
  INDEXABLE,
)

export function isAnalyticsOn(): boolean {
  return (
    Boolean(googleAnalyticsId) &&
    typeof window !== 'undefined' &&
    !isLocalHost(window.location.hostname)
  )
}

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

const IDLE_TIMEOUT_MS = 2000

function onIdle(run: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS })
    return () => window.cancelIdleCallback(handle)
  }
  const timer = window.setTimeout(run, 0)
  return () => window.clearTimeout(timer)
}

function insertGoogleTag(measurementId: string): void {
  const src = googleTagSrc(measurementId)
  if (document.querySelector(`script[src="${src}"]`)) return
  const script = document.createElement('script')
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

export function loadGoogleTagAfterPage(measurementId: string): () => void {
  let cancelIdle: (() => void) | undefined
  const loadWhenIdle = () => {
    cancelIdle = onIdle(() => insertGoogleTag(measurementId))
  }

  if (document.readyState === 'complete') loadWhenIdle()
  else window.addEventListener('load', loadWhenIdle, { once: true })

  return () => {
    window.removeEventListener('load', loadWhenIdle)
    cancelIdle?.()
  }
}

function pushGtag(...args: Array<unknown>): void {
  if (!isAnalyticsOn()) return
  if (typeof window.gtag === 'function') {
    window.gtag(...args)
    return
  }
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push(args)
}

export function trackPageView(path: string): void {
  if (!isAnalyticsOn()) return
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
