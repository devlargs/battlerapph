import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { configureData } from '@battlerapph/data';
import { readSupabaseEnv } from './env';

let supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (supabase) return supabase;
  const { url, anonKey } = readSupabaseEnv();
  supabase = createClient(url || 'http://localhost', anonKey || 'missing', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return supabase;
}

export function configureAppData(getClient: () => SupabaseClient = getSupabase): void {
  configureData({ getClient });
}
