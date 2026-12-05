import { describe, expect, it } from 'vitest'
import { isMaintenanceMode } from './maintenance'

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
