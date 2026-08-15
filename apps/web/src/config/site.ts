const DEFAULT_SITE_URL = 'https://battlerapph.com'

export function siteUrl(): string {
  const configured = import.meta.env.VITE_SITE_URL as string | undefined
  return (configured || DEFAULT_SITE_URL).replace(/\/$/, '')
}

export const DEFAULT_DESCRIPTION =
  'The Philippine battle rap archive — searchable transcripts, verse-by-verse lyrics, emcee profiles, events and venues.'
