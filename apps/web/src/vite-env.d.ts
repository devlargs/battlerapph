/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MEILISEARCH_HOST?: string
  readonly VITE_MEILISEARCH_API_KEY?: string
  readonly VITE_MEILISEARCH_ENVIRONMENT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
