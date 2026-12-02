import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { getSupabaseConfig } from '#/config/supabase'

export class DataError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DataError'
  }
}

let browserClient: SupabaseClient | null = null
let serverClient: SupabaseClient | null = null

function createConfiguredClient(isBrowser: boolean): SupabaseClient {
  const { url, anonKey, isConfigured } = getSupabaseConfig()
  if (!isConfigured || !url || !anonKey) {
    throw new DataError(
      'The database is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    )
  }

  return createClient(url, anonKey, {
    auth: isBrowser
      ? { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      : { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

export function getSupabase(): SupabaseClient {
  if (typeof window === 'undefined') {
    serverClient ??= createConfiguredClient(false)
    return serverClient
  }
  browserClient ??= createConfiguredClient(true)
  return browserClient
}

export async function callRpc<T>(
  fn: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await getSupabase().rpc(fn, args)
  if (error) throw new DataError(error.message)
  return data as T
}
