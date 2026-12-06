export function isMaintenanceMode(value: string | undefined): boolean {
  return value?.trim().toLowerCase() !== 'false'
}

const EXEMPT_PAGES = new Set(['/maintenance', '/privacy', '/terms'])

export function isMaintenanceExempt(pathname: string): boolean {
  if (pathname.startsWith('/.well-known/')) return true
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return EXEMPT_PAGES.has(trimmed)
}

export function redirectsToMaintenance(pathname: string, maintenanceMode: boolean): boolean {
  return maintenanceMode && !isMaintenanceExempt(pathname)
}
