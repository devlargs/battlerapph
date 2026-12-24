import { defineMiddleware } from 'nitro/h3'
import { canonicalRedirect, searchCleanupTarget } from '../lib/canonical-address'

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
  const cleaned = searchCleanupTarget(url, result.status, result.headers.get('location'))
  if (!cleaned) return result
  void result.body?.cancel()
  return permanentRedirect(cleaned)
})
