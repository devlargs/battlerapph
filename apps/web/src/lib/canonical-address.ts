const UNTOUCHED_PREFIXES = ['/_serverFn', '/assets/', '/fonts/', '/.well-known/']

type RequestAddress = { method: string; url: URL; host: string | null }

function isPageRequest(method: string, pathname: string) {
  if (method !== 'GET' && method !== 'HEAD') return false
  if (UNTOUCHED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return false
  const lastSegment = pathname.slice(pathname.lastIndexOf('/') + 1)
  return !lastSegment.includes('.')
}

export function canonicalPath(pathname: string) {
  const collapsed = pathname.replace(/\/{2,}/g, '/').toLowerCase()
  if (collapsed.length > 1 && collapsed.endsWith('/')) return collapsed.replace(/\/+$/, '') || '/'
  return collapsed
}

export function canonicalRedirect({ method, url, host }: RequestAddress) {
  const hostname = (host ?? url.host).toLowerCase()
  if (hostname.startsWith('www.')) {
    return `https://${hostname.slice(4)}${url.pathname}${url.search}`
  }
  if (!isPageRequest(method, url.pathname)) return null
  const path = canonicalPath(url.pathname)
  if (path === url.pathname) return null
  return `${path}${url.search}`
}

export function searchCleanupTarget(
  requestUrl: URL,
  status: number,
  location: string | null,
) {
  if (status !== 307 || !location) return null
  const target = new URL(location, requestUrl)
  if (target.origin !== requestUrl.origin || target.pathname !== requestUrl.pathname) return null
  return `${target.pathname}${target.search}`
}

type RedirectAddress = {
  requestUrl: URL
  status: number
  location: string | null
  readNames: string[] | null
}

export function redirectKeepingUnreadSearch({ requestUrl, status, location, readNames }: RedirectAddress) {
  if (status < 300 || status >= 400 || !location || !readNames) return null
  const target = new URL(location, requestUrl)
  if (target.origin !== requestUrl.origin) return null

  const unread = [...requestUrl.searchParams].filter(
    ([name]) => !readNames.includes(name) && !target.searchParams.has(name),
  )
  if (unread.length === 0) return null

  for (const [name, value] of unread) target.searchParams.append(name, value)
  return `${target.pathname}${target.search}${target.hash}`
}
