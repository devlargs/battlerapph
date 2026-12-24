import type { ReactNode } from 'react'
import { formatIsoDate, formatShortDate } from '@battlerapph/utils'

type EventDateProps = {
  value: string | null | undefined
  fallback?: string
  className?: string
  children?: ReactNode
}

export function EventDate({ value, fallback = '-', className, children }: EventDateProps) {
  const day = formatIsoDate(value)
  if (day === '-') return <span className={className}>{fallback}</span>
  return (
    <time dateTime={day} className={className}>
      {children ?? formatShortDate(value)}
    </time>
  )
}
