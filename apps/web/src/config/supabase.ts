export function getSupabaseConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  return { url, anonKey, isConfigured: Boolean(url && anonKey) }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured
}
