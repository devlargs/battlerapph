import { describe, expect, it } from 'vitest'
import { routeRules } from './route-rules'

type Rule = { swr?: number; cache?: { allowQuery?: unknown } }

const pagesThatReadTheQuery = ['/battles', '/emcees', '/events', '/locations']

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
})
