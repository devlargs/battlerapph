import { configureData, DataError } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'

import { getSupabaseConfig } from '#/config/supabase'

let browserClient: Promise<SupabaseClient> | null = null
let serverClient: Promise<SupabaseClient> | null = null

async function createConfiguredClient(isBrowser: boolean): Promise<SupabaseClient> {
  const { url, anonKey, isConfigured } = getSupabaseConfig()
  if (!isConfigured || !url || !anonKey) {
    throw new DataError(
      'The database is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    )
  }

  const { createClient } = await import('@supabase/supabase-js')
  return createClient(url, anonKey, {
    auth: isBrowser
      ? { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      : { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

export function getSupabase(): Promise<SupabaseClient> {
  if (typeof window === 'undefined') {
    serverClient ??= createConfiguredClient(false)
    return serverClient
  }
  browserClient ??= createConfiguredClient(true)
  return browserClient
}

export function configureWebData(): void {
  configureData({ getClient: getSupabase })
}
