import { APP_LINK_DETAIL_SECTIONS, APP_LINK_EXACT_PATHS } from '@battlerapph/utils'

export type AppLinkConfig = {
  appleTeamId: string
  appId: string
  androidCertFingerprints: Array<string>
}

const DEFAULT_APP_ID = 'com.battlerapph.app'
const PLACEHOLDER_TEAM_ID = 'TEAMID0000'

export function appLinkConfig(env: Record<string, string | undefined>): AppLinkConfig {
  return {
    appleTeamId: env.APPLE_TEAM_ID?.trim() || PLACEHOLDER_TEAM_ID,
    appId: env.MOBILE_APP_ID?.trim() || DEFAULT_APP_ID,
    androidCertFingerprints: (env.ANDROID_CERT_SHA256 ?? '')
      .split(',')
      .map((value) => value.trim().toUpperCase())
      .filter(Boolean),
  }
}

export function appLinkPathPatterns(): Array<string> {
  return [
    ...APP_LINK_EXACT_PATHS,
    ...APP_LINK_DETAIL_SECTIONS.map((section) => `/${section}/*`),
  ]
}

export function appleAppSiteAssociation(config: AppLinkConfig) {
  return {
    applinks: {
      details: [
        {
          appIDs: [`${config.appleTeamId}.${config.appId}`],
          components: appLinkPathPatterns().map((path) => ({ '/': path })),
        },
      ],
    },
  }
}

export function assetLinks(config: AppLinkConfig) {
  return [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: config.appId,
        sha256_cert_fingerprints: config.androidCertFingerprints,
      },
    },
  ]
}

export function jsonFileResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: {
      'content-type': 'application/json',
      'cache-control': 'public, max-age=3600',
    },
  })
}
