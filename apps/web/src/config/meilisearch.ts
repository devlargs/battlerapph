export function getMeilisearchConfig() {
  const host = import.meta.env.VITE_MEILISEARCH_HOST?.replace(/\/$/, '')
  const apiKey = import.meta.env.VITE_MEILISEARCH_API_KEY
  const environment =
    import.meta.env.VITE_MEILISEARCH_ENVIRONMENT ?? 'development'

  return { host, apiKey, environment, isConfigured: Boolean(host && apiKey) }
}

export function meilisearchIndexUid(
  environment: string,
  name: 'emcees' | 'battles' | 'events' | 'lines' | 'leagues',
) {
  return `${environment}_${name}`
}
