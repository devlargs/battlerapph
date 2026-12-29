import { configureData, DataError } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'

import { getSupabaseConfig } from '#/config/supabase'
import { fetchWatchingForBlock } from '#/services/blocked-account'

let browserClient: Promise<SupabaseClient> | null = null
let serverClient: Promise<SupabaseClient> | null = null
const browserClientListeners = new Set<() => void>()

export function sessionStorageKey(): string | null {
  const { url } = getSupabaseConfig()
  return url ? `sb-${new URL(url).hostname.split('.')[0]}-auth-token` : null
}

export function hasStoredSession(): boolean {
  const key = sessionStorageKey()
  try {
    return key !== null && window.localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

export function onBrowserClient(listener: () => void): () => void {
  browserClientListeners.add(listener)
  if (browserClient) listener()
  return () => browserClientListeners.delete(listener)
}

async function createConfiguredClient(isBrowser: boolean): Promise<SupabaseClient> {
  const { url, anonKey, isConfigured } = getSupabaseConfig()
  if (!isConfigured || !url || !anonKey) {
    throw new DataError(
      'The database is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    )
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase: SupabaseClient = createClient(url, anonKey, {
    auth: isBrowser
      ? {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: sessionStorageKey() ?? undefined,
        }
      : { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: isBrowser ? { fetch: fetchWatchingForBlock(() => supabase.auth) } : undefined,
  })
  return supabase
}

export function getSupabase(): Promise<SupabaseClient> {
  if (typeof window === 'undefined') {
    serverClient ??= createConfiguredClient(false)
    return serverClient
  }
  if (browserClient) return browserClient

  const created = createConfiguredClient(true)
  browserClient = created
  created.catch(() => {
    if (browserClient === created) browserClient = null
  })
  browserClientListeners.forEach((listener) => listener())
  return created
}

export function configureWebData(): void {
  configureData({ getClient: getSupabase })
}
