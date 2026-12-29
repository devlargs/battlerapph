import { ARCHIVE_LIFETIME_SECONDS } from './archive-lifetime'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  LOCATIONS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from './list-search-params'
import { securityHeaders } from './security-headers'

const FIVE_MINUTES = 300
const FIFTEEN_MINUTES = 900
const ONE_HOUR = 3600
const ONE_DAY = 86400
const THIRTY_DAYS = 2592000

function archivePage(lifetime: number, allowQuery?: string[]) {
  const staleMaxAge = ARCHIVE_LIFETIME_SECONDS - lifetime
  return { swr: lifetime, cache: allowQuery ? { staleMaxAge, allowQuery } : { staleMaxAge } }
}

function fixedPage(lifetime: number) {
  return { swr: lifetime, cache: { staleMaxAge: ONE_HOUR } }
}

const searchNamesReadBy: Record<string, string[]> = {
  '/battles': [...Object.keys(BATTLES_SEARCH_DEFAULTS), 't'],
  '/emcees': Object.keys(EMCEES_SEARCH_DEFAULTS),
  '/events': Object.keys(EVENTS_SEARCH_DEFAULTS),
  '/locations': Object.keys(LOCATIONS_SEARCH_DEFAULTS),
  '/tournaments': Object.keys(TOURNAMENTS_SEARCH_DEFAULTS),
  '/leagues': [],
}

const cachedBySearchNames = Object.fromEntries(
  Object.entries(searchNamesReadBy).map(([section, allowQuery]) => [
    `${section}/**`,
    archivePage(FIFTEEN_MINUTES, allowQuery),
  ]),
)

export function cachedSearchNames(pathname: string): string[] | null {
  const section = `/${pathname.split('/')[1]}`
  return Object.hasOwn(searchNamesReadBy, section) ? searchNamesReadBy[section] : null
}

export const routeRules = {
  '/**': { headers: securityHeaders },
  '/': archivePage(FIVE_MINUTES),
  ...cachedBySearchNames,
  '/about': fixedPage(ONE_DAY),
  '/privacy': fixedPage(ONE_DAY),
  '/terms': fixedPage(ONE_DAY),
  '/contact': archivePage(FIFTEEN_MINUTES),
  '/sitemap.xml': fixedPage(ONE_HOUR),
  '/fonts/**': { headers: { 'cache-control': `public, max-age=${THIRTY_DAYS}` } },
  '/account/**': { headers: { 'cache-control': 'no-store' } },
  '/user/**': { headers: { 'cache-control': 'no-store' } },
}
