import { isIndexable } from '#/lib/indexing'
import { isMaintenanceMode } from '#/lib/maintenance'

const DEFAULT_SITE_URL = 'https://battlerapph.com'

export const KOFI_URL = 'https://ko-fi.com/battlerapph'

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

export const DEFAULT_TITLE =
  'Battle Rap PH | Battle Rap Philippines Lyrics, FlipTop & More'

export const DEFAULT_DESCRIPTION =
  'Battle Rap PH (Battle Rap Philippines): rap battle lyrics and transcripts from FlipTop, Motus and other leagues, with emcee records, events and tournaments.'

export const MAINTENANCE_MODE = isMaintenanceMode(
  import.meta.env.VITE_MAINTENANCE_MODE as string | undefined,
)

export const INDEXABLE = isIndexable(
  import.meta.env.VITE_INDEXABLE as string | undefined,
)
