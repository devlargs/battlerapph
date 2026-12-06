import { describe, expect, it } from 'vitest'
import { isAppLinkPath } from '@battlerapph/utils'
import {
  appLinkConfig,
  appLinkPathPatterns,
  appleAppSiteAssociation,
  assetLinks,
  jsonFileResponse,
} from './app-links'

describe('appLinkConfig', () => {
  it('reads the ids from the environment', () => {
    expect(
      appLinkConfig({
        APPLE_TEAM_ID: ' ABCDE12345 ',
        MOBILE_APP_ID: 'com.example.app',
        ANDROID_CERT_SHA256: 'aa:bb, CC:DD ,',
      }),
    ).toEqual({
      appleTeamId: 'ABCDE12345',
      appId: 'com.example.app',
      androidCertFingerprints: ['AA:BB', 'CC:DD'],
    })
  })

  it('falls back to the app id and a placeholder team before the store accounts exist', () => {
    expect(appLinkConfig({})).toEqual({
      appleTeamId: 'TEAMID0000',
      appId: 'com.battlerapph.app',
      androidCertFingerprints: [],
    })
  })
})

describe('appleAppSiteAssociation', () => {
  const file = appleAppSiteAssociation(
    appLinkConfig({ APPLE_TEAM_ID: 'ABCDE12345' }),
  )

  it('names the app', () => {
    expect(file.applinks.details[0].appIDs).toEqual(['ABCDE12345.com.battlerapph.app'])
  })

  it('lists exactly the app link paths', () => {
    expect(file.applinks.details[0].components.map((c) => c['/'])).toEqual([
      '/',
      '/battles',
      '/emcees',
      '/events',
      '/locations',
      '/stats',
      '/battles/*',
      '/emcees/*',
      '/events/*',
      '/locations/*',
    ])
  })

  it('only lists paths the app opens', () => {
    for (const pattern of appLinkPathPatterns()) {
      expect(isAppLinkPath(pattern.replace('*', 'some-slug'))).toBe(true)
    }
  })
})

describe('assetLinks', () => {
  it('lists the package and fingerprints', () => {
    const [entry] = assetLinks(appLinkConfig({ ANDROID_CERT_SHA256: 'AA:BB' }))
    expect(entry.relation).toEqual(['delegate_permission/common.handle_all_urls'])
    expect(entry.target).toEqual({
      namespace: 'android_app',
      package_name: 'com.battlerapph.app',
      sha256_cert_fingerprints: ['AA:BB'],
    })
  })
})

describe('jsonFileResponse', () => {
  it('answers 200 with JSON', async () => {
    const response = jsonFileResponse({ ok: true })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/json')
    expect(await response.json()).toEqual({ ok: true })
  })
})
