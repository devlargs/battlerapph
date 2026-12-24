import { defineMiddleware } from 'nitro/h3'
import {
  canonicalRedirect,
  redirectKeepingUnreadSearch,
  searchCleanupTarget,
} from '../lib/canonical-address'
import { cachedSearchNames } from '../lib/route-rules'

function permanentRedirect(location: string) {
  return new Response(null, {
    status: 301,
    headers: { location, 'cache-control': 'public, max-age=3600' },
  })
}

export default defineMiddleware(async (event, next) => {
  const url = new URL(event.req.url)
  const target = canonicalRedirect({
    method: event.req.method,
    url,
    host: event.req.headers.get('x-forwarded-host') ?? event.req.headers.get('host'),
  })
  if (target) return permanentRedirect(target)

  const result = await next()
  if (!(result instanceof Response)) return result

  const { status } = result
  const originalLocation = result.headers.get('location')
  const restored = redirectKeepingUnreadSearch({
    requestUrl: url,
    status,
    location: originalLocation,
    readNames: cachedSearchNames(url.pathname),
  })
  const cleaned = searchCleanupTarget(url, status, restored ?? originalLocation)
  if (cleaned) {
    void result.body?.cancel()
    return permanentRedirect(cleaned)
  }
  if (!restored) return result

  const headers = new Headers(result.headers)
  headers.set('location', restored)
  return new Response(result.body, { status, headers })
})
