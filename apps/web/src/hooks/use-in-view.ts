import { useEffect, useRef, useState } from 'react'

/**
 * Fires once, the first time the element enters the viewport.
 *
 * Deliberately one-shot: things that re-animate every time you scroll past
 * them get irritating fast. Returns `true` immediately when IntersectionObserver
 * is unavailable, so unsupported browsers get the finished state rather than
 * content stuck in its "before" pose.
 */
export function useInView<T extends HTMLElement>(rootMargin = '-10% 0px') {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin])

  return { ref, inView }
}
