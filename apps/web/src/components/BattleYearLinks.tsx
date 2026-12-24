import { Link } from '@tanstack/react-router'
import { useBattleYears } from '#/hooks/use-battles'
import { BATTLES_SEARCH_DEFAULTS } from '#/lib/list-search-params'

export default function BattleYearLinks({
  currentYear,
  className = '',
}: {
  currentYear?: number
  className?: string
}) {
  const years = useBattleYears()
  if (years.length === 0) return null

  return (
    <nav aria-label="Battles by year" className={className}>
      <div className="section-head">
        <h2>Battles by year</h2>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-(--space-2xs)">
        {years.map(({ year, battles }) => {
          const isCurrent = year === currentYear
          return (
            <li key={year}>
              <Link
                to="/battles"
                search={{ ...BATTLES_SEARCH_DEFAULTS, year }}
                aria-current={isCurrent ? 'page' : undefined}
                className={`flex min-h-11 items-baseline justify-between gap-(--space-xs) px-(--space-sm) py-(--space-xs) transition-colors duration-[--dur-fast] ${
                  isCurrent
                    ? 'bg-fg text-fg-inverse'
                    : 'bg-surface text-fg hover:bg-fg hover:text-fg-inverse'
                }`}
              >
                <span className="score text-xl">{year}</span>
                <span className="tnum text-xs">
                  {battles}
                  <span className="sr-only"> {battles === 1 ? 'battle' : 'battles'}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
