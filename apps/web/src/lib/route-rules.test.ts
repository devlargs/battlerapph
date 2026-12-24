import { describe, expect, it } from 'vitest'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from './list-search-params'
import { cachedSearchNames, routeRules } from './route-rules'
import { securityHeaders } from './security-headers'

type Rule = { swr?: number; cache?: { allowQuery?: unknown } }

const cachedNames = (path: string) =>
  (routeRules as Record<string, Rule>)[path]?.cache?.allowQuery

describe('routeRules', () => {
  it.each([
    ['/battles/**', { ...BATTLES_SEARCH_DEFAULTS, t: 0 }],
    ['/emcees/**', EMCEES_SEARCH_DEFAULTS],
    ['/events/**', EVENTS_SEARCH_DEFAULTS],
    ['/tournaments/**', TOURNAMENTS_SEARCH_DEFAULTS],
    ['/locations/**', {}],
    ['/leagues/**', {}],
  ])('caches %s by exactly the search settings its pages read', (path, settings) => {
    expect((routeRules as Record<string, Rule>)[path]?.swr).toBe(900)
    expect(cachedNames(path)).toEqual(Object.keys(settings))
  })

  it('finds the search settings of a page address', () => {
    expect(cachedSearchNames('/battles/damsa-vs-towpher/watch')).toContain('t')
    expect(cachedSearchNames('/leagues/fliptop')).toEqual([])
    expect(cachedSearchNames('/')).toBeNull()
    expect(cachedSearchNames('/constructor')).toBeNull()
  })

  it('sends the security headers on every path', () => {
    const catchAll = (routeRules as Record<string, { headers?: unknown }>)['/**']
    expect(catchAll.headers).toEqual(securityHeaders)
  })

  it.each(['/about', '/privacy', '/terms'])('caches %s for a day', (path) => {
    expect((routeRules as Record<string, Rule>)[path]?.swr).toBe(86400)
  })

  it('lets browsers keep the font files for a month', () => {
    const fonts = (routeRules as Record<string, { headers?: Record<string, string> }>)['/fonts/**']
    expect(fonts.headers?.['cache-control']).toBe('public, max-age=2592000')
  })
})
