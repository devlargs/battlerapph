import { afterEach, describe, expect, it, vi } from 'vitest'
import { STORAGE } from '#/constants/storage'
import { parseThemePreference } from './theme'
import { THEME_BOOTSTRAP } from './theme-bootstrap'

describe('parseThemePreference', () => {
  it('keeps a saved choice', () => {
    expect(parseThemePreference('system')).toBe('system')
    expect(parseThemePreference('light')).toBe('light')
    expect(parseThemePreference('dark')).toBe('dark')
  })

  it('is dark when nothing is saved', () => {
    expect(parseThemePreference(null)).toBe('dark')
  })

  it('is dark for a value it does not know', () => {
    expect(parseThemePreference('sepia')).toBe('dark')
  })
})

describe('THEME_BOOTSTRAP', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function run(stored: string | null, deviceLight: boolean, blocked = false) {
    const dataset: Record<string, string> = {}
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => {
        if (blocked) throw new Error('blocked')
        return key === STORAGE.theme ? stored : null
      },
    })
    vi.stubGlobal('window', { matchMedia: () => ({ matches: deviceLight }) })
    vi.stubGlobal('document', { documentElement: { dataset } })
    new Function(THEME_BOOTSTRAP)()
    return dataset.theme
  }

  it('opens in dark on a light device when nothing is saved', () => {
    expect(run(null, true)).toBe('dark')
  })

  it('follows the device when System is saved', () => {
    expect(run('system', true)).toBe('light')
    expect(run('system', false)).toBe('dark')
  })

  it('keeps a saved light or dark choice', () => {
    expect(run('light', false)).toBe('light')
    expect(run('dark', true)).toBe('dark')
  })

  it('is dark when storage is blocked', () => {
    expect(run(null, true, true)).toBe('dark')
  })
})
