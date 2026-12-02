import { getSupabaseConfig } from '#/config/supabase'
import { env } from '#/lib/env'

export function getImportMetaEnvEntries(): Array<{ key: string; value: string }> {
  return Object.entries(import.meta.env)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => a.key.localeCompare(b.key))
}

export function getClientEnvDiagnostics() {
  const supabase = getSupabaseConfig()
  return {
    mode: import.meta.env.MODE,
    dev: import.meta.env.DEV,
    prod: import.meta.env.PROD,
    ssr: import.meta.env.SSR,
    baseUrl: import.meta.env.BASE_URL,
    supabase: {
      url: supabase.url ?? null,
      anonKeySet: Boolean(supabase.anonKey),
      anonKeyLength: supabase.anonKey?.length ?? 0,
      isConfigured: supabase.isConfigured,
    },
    appEnv: {
      googleAnalyticsIdSet: Boolean(env.googleAnalyticsId),
    },
  }
}
