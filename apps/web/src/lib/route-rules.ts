import { securityHeaders } from './security-headers'

const FIFTEEN_MINUTES = 900
const ONE_DAY = 86400
const THIRTY_DAYS = 2592000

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
  '/leagues/**': cachedWithQuery(FIFTEEN_MINUTES),
  '/about': { swr: ONE_DAY },
  '/privacy': { swr: ONE_DAY },
  '/terms': { swr: ONE_DAY },
  '/contact': { swr: FIFTEEN_MINUTES },
  '/sitemap.xml': { swr: 3600 },
  '/fonts/**': { headers: { 'cache-control': `public, max-age=${THIRTY_DAYS}` } },
  '/debug': { headers: { 'cache-control': 'no-store' } },
  '/account/**': { headers: { 'cache-control': 'no-store' } },
}
