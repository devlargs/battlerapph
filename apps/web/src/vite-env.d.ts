/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MEILISEARCH_HOST?: string
  readonly VITE_MEILISEARCH_API_KEY?: string
  readonly VITE_MEILISEARCH_ENVIRONMENT?: string
  readonly VITE_WORDPRESS_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
