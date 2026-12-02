import { useNavigate, useRouterState } from '@tanstack/react-router'

export function useAppNavigate() {
  const navigate = useNavigate()

  return (path: string) => {
    const [pathname, query] = path.split('?')
    const search: Record<string, string> = {}
    if (query) {
      for (const [key, value] of new URLSearchParams(query)) {
        search[key] = value
      }
    }
    navigate({
      to: pathname,
      search: Object.keys(search).length > 0 ? search : undefined,
    })
  }
}

export function useNormalizedPath() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  if (!pathname || pathname === '/') return '/'
  return `/${pathname.split('/').filter(Boolean)[0]}`
}
