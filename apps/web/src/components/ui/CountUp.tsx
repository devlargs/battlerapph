import { useEffect, useState } from 'react'

import { useInView } from '#/hooks/use-in-view'


const DURATION = 1100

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

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{value.toLocaleString()}</span>
      <span aria-hidden="true">{(shown ?? value).toLocaleString()}</span>
    </p>
  )
}
