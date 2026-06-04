import { getMeilisearchConfig } from '#/config/meilisearch'
import { env } from '#/lib/env'
import { getWordPressUrl } from '#/config/wordpress'

/** Vite exposes only `VITE_*` and `NEXT_PUBLIC_*` (see vite.config envPrefix). */
export function getImportMetaEnvEntries(): Array<{ key: string; value: string }> {
  return Object.entries(import.meta.env)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => a.key.localeCompare(b.key))
}

export function getClientEnvDiagnostics() {
  const meili = getMeilisearchConfig()
  return {
    mode: import.meta.env.MODE,
    dev: import.meta.env.DEV,
    prod: import.meta.env.PROD,
    ssr: import.meta.env.SSR,
    baseUrl: import.meta.env.BASE_URL,
    meilisearch: {
      host: meili.host ?? null,
      environment: meili.environment,
      apiKeySet: Boolean(meili.apiKey),
      apiKeyLength: meili.apiKey?.length ?? 0,
      isConfigured: meili.isConfigured,
    },
    appEnv: {
      graphqlUrl: env.graphqlUrl ?? null,
      httpUrl: env.httpUrl ?? null,
      googleClientIdSet: Boolean(env.googleClientId),
      recaptchaSiteKeySet: Boolean(env.recaptchaSiteKey),
    },
    wordpressUrl: getWordPressUrl(),
  }
}
