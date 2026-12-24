import { describe, expect, it } from 'vitest'
import { isDownForMaintenance, isMaintenanceMode, MAINTENANCE_HEADERS } from './maintenance'

describe('isMaintenanceMode', () => {
  it('stays on when the setting is missing or empty', () => {
    expect(isMaintenanceMode(undefined)).toBe(true)
    expect(isMaintenanceMode('')).toBe(true)
  })

  it('stays on for any value other than false', () => {
    expect(isMaintenanceMode('true')).toBe(true)
    expect(isMaintenanceMode('no')).toBe(true)
  })

  it('turns off only for false', () => {
    expect(isMaintenanceMode('false')).toBe(false)
    expect(isMaintenanceMode(' FALSE ')).toBe(false)
  })
})

describe('isDownForMaintenance', () => {
  it('takes ordinary pages down while maintenance is on', () => {
    for (const path of ['/', '/battles', '/maintenance', '/privacy-policy', '/well-known/assetlinks.json']) {
      expect(isDownForMaintenance(path, true)).toBe(true)
    }
  })

  it('keeps the legal pages, app link files and crawler files reachable', () => {
    for (const path of [
      '/privacy',
      '/terms/',
      '/.well-known/assetlinks.json',
      '/.well-known/apple-app-site-association',
      '/robots.txt',
      '/llms.txt',
      '/sitemap.xml',
      '/sitemaps/battles.xml',
    ]) {
      expect(isDownForMaintenance(path, true)).toBe(false)
    }
  })

  it('takes nothing down while maintenance is off', () => {
    expect(isDownForMaintenance('/battles', false)).toBe(false)
  })
})

describe('MAINTENANCE_HEADERS', () => {
  it('asks crawlers to come back and caches to keep nothing', () => {
    expect(MAINTENANCE_HEADERS['retry-after']).toBe('3600')
    expect(MAINTENANCE_HEADERS['cache-control']).toBe('no-store')
  })
})
