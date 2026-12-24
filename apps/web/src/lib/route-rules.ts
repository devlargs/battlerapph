import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from './list-search-params'
import { securityHeaders } from './security-headers'

const FIFTEEN_MINUTES = 900
const ONE_DAY = 86400
const THIRTY_DAYS = 2592000

const searchNamesReadBy: Record<string, string[]> = {
  '/battles': [...Object.keys(BATTLES_SEARCH_DEFAULTS), 't'],
  '/emcees': Object.keys(EMCEES_SEARCH_DEFAULTS),
  '/events': Object.keys(EVENTS_SEARCH_DEFAULTS),
  '/locations': [],
  '/tournaments': Object.keys(TOURNAMENTS_SEARCH_DEFAULTS),
  '/leagues': [],
}

const cachedBySearchNames = Object.fromEntries(
  Object.entries(searchNamesReadBy).map(([section, allowQuery]) => [
    `${section}/**`,
    { swr: FIFTEEN_MINUTES, cache: { allowQuery } },
  ]),
)

export function cachedSearchNames(pathname: string): string[] | null {
  const section = `/${pathname.split('/')[1]}`
  return Object.hasOwn(searchNamesReadBy, section) ? searchNamesReadBy[section] : null
}

export const routeRules = {
  '/**': { headers: securityHeaders },
  '/': { swr: 300 },
  ...cachedBySearchNames,
  '/about': { swr: ONE_DAY },
  '/privacy': { swr: ONE_DAY },
  '/terms': { swr: ONE_DAY },
  '/contact': { swr: FIFTEEN_MINUTES },
  '/sitemap.xml': { swr: 3600 },
  '/fonts/**': { headers: { 'cache-control': `public, max-age=${THIRTY_DAYS}` } },
  '/account/**': { headers: { 'cache-control': 'no-store' } },
}
