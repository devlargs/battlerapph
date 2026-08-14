import { useEffect, useState } from 'react'

import { useInView } from '#/hooks/use-in-view'

/**
 * Counts a real figure up from zero the first time it scrolls into view.
 *
 * Three things it deliberately does NOT do:
 *  - It never renders a fake number. Until the value has actually loaded, it
 *    shows an em-dash; the count only ever runs toward the true figure.
 *  - It never hides the real value from assistive tech or from a crawler —
 *    the accessible text is the final number from the first paint, and only
 *    the visual layer animates.
 *  - It doesn't animate at all under `prefers-reduced-motion`, or where
 *    IntersectionObserver is missing. Both land straight on the final value.
 */

const DURATION = 1100

// Ease-out cubic: fast start, settles gently. A linear count looks mechanical.
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

export default function CountUp({
  value,
  className = '',
}: {
  value?: number
  className?: string
}) {
  const { ref, inView } = useInView<HTMLParagraphElement>()
  const [shown, setShown] = useState<number | null>(null)

  useEffect(() => {
    if (value === undefined || !inView) return

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setShown(value)
      return
    }

    let frame = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION)
      setShown(Math.round(easeOut(t) * value))
      if (t < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, inView])

  if (value === undefined) {
    return (
      <p ref={ref} className={className}>
        —
      </p>
    )
  }

  // The true figure is always the accessible text; the ticking digits are
  // presentational only.
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{value.toLocaleString()}</span>
      <span aria-hidden="true">{(shown ?? value).toLocaleString()}</span>
    </p>
  )
}
