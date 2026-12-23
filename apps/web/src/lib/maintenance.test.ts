import { describe, expect, it } from 'vitest'
import { isMaintenanceMode, redirectsToMaintenance } from './maintenance'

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

describe('redirectsToMaintenance', () => {
  it('redirects ordinary pages while maintenance is on', () => {
    expect(redirectsToMaintenance('/battles', true)).toBe(true)
    expect(redirectsToMaintenance('/', true)).toBe(true)
    expect(redirectsToMaintenance('/privacy-policy', true)).toBe(true)
    expect(redirectsToMaintenance('/well-known/assetlinks.json', true)).toBe(true)
  })

  it('keeps the maintenance, legal and app link pages reachable', () => {
    expect(redirectsToMaintenance('/maintenance', true)).toBe(false)
    expect(redirectsToMaintenance('/privacy', true)).toBe(false)
    expect(redirectsToMaintenance('/terms/', true)).toBe(false)
    expect(redirectsToMaintenance('/.well-known/assetlinks.json', true)).toBe(false)
    expect(redirectsToMaintenance('/.well-known/apple-app-site-association', true)).toBe(false)
  })

  it('never redirects while maintenance is off', () => {
    expect(redirectsToMaintenance('/battles', false)).toBe(false)
  })
})
