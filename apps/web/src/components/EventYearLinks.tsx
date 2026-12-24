import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useEventYears } from '#/hooks/use-events'
import { EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params'

function YearLink({
  year,
  isCurrent,
  children,
}: {
  year: number
  isCurrent: boolean
  children: ReactNode
}) {
  return (
    <Link
      to="/events"
      search={{ ...EVENTS_SEARCH_DEFAULTS, year }}
      resetScroll={false}
      activeOptions={{ exact: true }}
      aria-current={isCurrent ? 'true' : undefined}
      className={`flex h-12 flex-col items-center justify-center gap-0.5 whitespace-nowrap transition-colors duration-[--dur-fast] ${
        isCurrent ? 'bg-fg text-fg-inverse' : 'text-fg hover:bg-fg hover:text-fg-inverse'
      }`}
    >
      {children}
    </Link>
  )
}

export default function EventYearLinks({
  currentYear,
  isWholeList,
}: {
  currentYear: number
  isWholeList: boolean
}) {
  const years = useEventYears()
  if (years.length === 0) return null

  return (
    <nav aria-label="Events by year" className="border-b border-line py-(--space-xs)">
      <ul className="grid grid-cols-6 sm:grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))]">
        <li>
          <YearLink year={0} isCurrent={isWholeList}>
            <span className="score text-lg uppercase leading-none">All</span>
          </YearLink>
        </li>
        {years.map(({ year, events }) => (
          <li key={year}>
            <YearLink year={year} isCurrent={year === currentYear}>
              <span className="score text-lg leading-none">{year}</span>
              <span className="tnum text-xs leading-none">
                {events}
                <span className="sr-only"> {events === 1 ? 'event' : 'events'}</span>
              </span>
            </YearLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
