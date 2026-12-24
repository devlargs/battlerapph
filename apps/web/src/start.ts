import { createMiddleware, createStart } from '@tanstack/react-start'
import { MAINTENANCE_MODE } from '#/config/site'
import { getSupabaseConfig } from '#/config/supabase'
import { isFailedRender } from '#/lib/failed-render'
import { isDownForMaintenance } from '#/lib/maintenance'
import { contentSecurityPolicy, createNonce } from '#/lib/security-headers'

const contentSecurityPolicyMiddleware = createMiddleware().server(
  async ({ next }) => {
    const nonce = createNonce()
    const result = await next({ context: { nonce } })
    const isHtml = result.response.headers
      .get('content-type')
      ?.includes('text/html')
    if (isHtml && !import.meta.env.DEV) {
      result.response.headers.set(
        'content-security-policy',
        contentSecurityPolicy({ nonce, supabaseUrl: getSupabaseConfig().url }),
      )
    }
    return result
  },
)

const uncachedErrorsMiddleware = createMiddleware().server(async ({ next }) => {
  const result = await next()
  const { status, headers } = result.response
  if (status >= 500) {
    headers.set('cache-control', 'no-store')
    return result
  }
  if (status !== 200 || !headers.get('content-type')?.includes('text/html')) return result

  const html = await result.response.text()
  if (!isFailedRender(html)) return new Response(html, { status, headers })

  headers.set('cache-control', 'no-store')
  return new Response(html, { status: 500, headers })
})

const maintenanceMiddleware = createMiddleware()
  .middleware([contentSecurityPolicyMiddleware])
  .server(async ({ next, pathname, context }) => {
    if (!isDownForMaintenance(pathname, MAINTENANCE_MODE)) return next()
    const { maintenanceResponse } = await import('#/server/maintenance-response')
    return maintenanceResponse(context.nonce)
  })

export const startInstance = createStart(() => ({
  requestMiddleware: [
    contentSecurityPolicyMiddleware,
    uncachedErrorsMiddleware,
    maintenanceMiddleware,
  ],
}))

declare module '@tanstack/react-start' {
  interface Register {
    config: Awaited<ReturnType<typeof startInstance.getOptions>>
  }
}
