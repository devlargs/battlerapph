import { isIndexable } from '#/lib/indexing'
import { isMaintenanceMode } from '#/lib/maintenance'

const DEFAULT_SITE_URL = 'https://battlerapph.com'

export function siteUrl(): string {
  const configured = import.meta.env.VITE_SITE_URL as string | undefined
  return (configured || DEFAULT_SITE_URL).replace(/\/$/, '')
}

export function defaultOgImage(): string {
  return `${siteUrl()}/og-default.png`
}

export function absoluteImageUrl(value?: string | null): string | undefined {
  const trimmed = value?.trim()
  if (!trimmed) return undefined
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `${siteUrl()}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`
}

export const DEFAULT_DESCRIPTION =
  'The Philippine battle rap archive: searchable transcripts, verse-by-verse lyrics, emcee profiles, events and venues.'

export const MAINTENANCE_MODE = isMaintenanceMode(
  import.meta.env.VITE_MAINTENANCE_MODE as string | undefined,
)

export const INDEXABLE = isIndexable(
  import.meta.env.VITE_INDEXABLE as string | undefined,
)
