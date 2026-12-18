import { securityHeaders } from './security-headers'

const FIFTEEN_MINUTES = 900

const cachedWithQuery = (swr: number) => ({
  swr,
  cache: { allowQuery: true as const },
})

export const routeRules = {
  '/**': { headers: securityHeaders },
  '/': { swr: 300 },
  '/battles/**': cachedWithQuery(FIFTEEN_MINUTES),
  '/emcees/**': cachedWithQuery(FIFTEEN_MINUTES),
  '/events/**': cachedWithQuery(FIFTEEN_MINUTES),
  '/locations/**': cachedWithQuery(FIFTEEN_MINUTES),
  '/tournaments/**': cachedWithQuery(FIFTEEN_MINUTES),
  '/sitemap.xml': { swr: 3600 },
  '/debug': { headers: { 'cache-control': 'no-store' } },
  '/account/**': { headers: { 'cache-control': 'no-store' } },
}
