import { describe, expect, it } from 'vitest'
import { routeRules } from './route-rules'
import { securityHeaders } from './security-headers'

type Rule = { swr?: number; cache?: { allowQuery?: unknown } }

const pagesThatReadTheQuery = ['/battles', '/emcees', '/events', '/locations', '/tournaments', '/leagues']

describe('routeRules', () => {
  it.each(pagesThatReadTheQuery)(
    'passes the full query string to cached %s pages',
    (prefix) => {
      const cachedRules = Object.entries(routeRules as Record<string, Rule>)
        .filter(([path, rule]) => path.startsWith(prefix) && rule.swr)
      expect(cachedRules.length).toBeGreaterThan(0)
      for (const [, rule] of cachedRules) {
        expect(rule.cache?.allowQuery).toBe(true)
      }
    },
  )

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
