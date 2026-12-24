export function isMaintenanceMode(value: string | undefined): boolean {
  return value?.trim().toLowerCase() !== 'false'
}

const EXEMPT_PATHS = new Set(['/privacy', '/terms', '/robots.txt', '/llms.txt', '/sitemap.xml'])

const EXEMPT_PREFIXES = ['/.well-known/', '/sitemaps/']

export const MAINTENANCE_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'retry-after': '3600',
}

export function isMaintenanceExempt(pathname: string): boolean {
  if (EXEMPT_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return EXEMPT_PATHS.has(trimmed)
}

export function isDownForMaintenance(pathname: string, maintenanceMode: boolean): boolean {
  return maintenanceMode && !isMaintenanceExempt(pathname)
}
