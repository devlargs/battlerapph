import { createMiddleware, createStart } from '@tanstack/react-start'
import { getSupabaseConfig } from '#/config/supabase'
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

export const startInstance = createStart(() => ({
  requestMiddleware: [contentSecurityPolicyMiddleware],
}))

declare module '@tanstack/react-start' {
  interface Register {
    config: Awaited<ReturnType<typeof startInstance.getOptions>>
  }
}
