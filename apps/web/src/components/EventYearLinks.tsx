import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useEventYears } from '#/hooks/use-events'
import { EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params'

const WIDEST_CELL_REM = 6

function YearLink({
  year,
  leagueId,
  isCurrent,
  children,
}: {
  year: number
  leagueId: string
  isCurrent: boolean
  children: ReactNode
}) {
  return (
    <Link
      to="/events"
      search={{ ...EVENTS_SEARCH_DEFAULTS, year, league: leagueId }}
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
  leagueId,
  isWholeList,
}: {
  currentYear: number
  leagueId: string
  isWholeList: boolean
}) {
  const { years, isUpdating } = useEventYears(leagueId)
  if (years.length === 0) return null
  const widestRow = { '--widest-row': `${(years.length + 1) * WIDEST_CELL_REM}rem` } as CSSProperties

  return (
    <nav aria-label="Events by year" className="border-b border-line py-(--space-xs)">
      <ul
        style={widestRow}
        className={`grid grid-cols-6 transition-opacity duration-[--dur-fast] sm:max-w-(--widest-row) sm:grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] ${
          isUpdating ? 'opacity-60' : ''
        }`}
      >
        <li>
          <YearLink year={0} leagueId={leagueId} isCurrent={isWholeList}>
            <span className="score text-lg uppercase leading-none">All</span>
          </YearLink>
        </li>
        {years.map(({ year, events }) => (
          <li key={year}>
            <YearLink year={year} leagueId={leagueId} isCurrent={year === currentYear}>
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
