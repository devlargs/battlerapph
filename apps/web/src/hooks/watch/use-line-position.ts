import { useEffect, useState, type RefObject } from 'react'

export type LinePosition = 'above' | 'below' | 'visible'

const OUT_OF_VIEW_DELAY_MS = 300

export function useLinePosition({
  scrollRef,
  lineId,
  layoutKey,
}: {
  scrollRef: RefObject<HTMLElement | null>
  lineId: string | null
  layoutKey: string
}): LinePosition {
  const [position, setPosition] = useState<LinePosition>('visible')

  useEffect(() => {
    const scroller = scrollRef.current
    const row = lineId
      ? scroller?.querySelector<HTMLElement>(`[data-line-id="${CSS.escape(lineId)}"]`)
      : null

    if (!scroller || !row || typeof IntersectionObserver === 'undefined') {
      setPosition('visible')
      return
    }

    let timer: number | undefined
    const observer = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(timer)
        if (entries[entries.length - 1].isIntersecting) {
          setPosition('visible')
          return
        }
        timer = window.setTimeout(() => {
          const isAbove = row.getBoundingClientRect().top < scroller.getBoundingClientRect().top
          setPosition(isAbove ? 'above' : 'below')
        }, OUT_OF_VIEW_DELAY_MS)
      },
      { root: scroller },
    )

    observer.observe(row)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [scrollRef, lineId, layoutKey])

  return position
}
