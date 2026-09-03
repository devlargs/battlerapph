import { useEffect, useState } from 'react'

export function useHashAnchor(): string | null {
  const [anchor, setAnchor] = useState<string | null>(null)

  useEffect(() => {
    const read = () => setAnchor(window.location.hash.slice(1) || null)

    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  return anchor
}
