import { leagueHandle } from '@battlerapph/data'
import { useEventLeagueFilterOptions } from '#/hooks/use-events'

export default function LeagueFilter({
  id,
  value,
  onChange,
  className = '',
}: {
  id: string
  value: string
  onChange: (league: string) => void
  className?: string
}) {
  const { data: leagues = [] } = useEventLeagueFilterOptions()

  return (
    <>
      <label htmlFor={id} className="sr-only">
        League
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg ${className}`}
      >
        <option value="">All leagues</option>
        {leagues.map((league) => (
          <option key={league._id} value={leagueHandle(league)}>
            {league.name}
          </option>
        ))}
      </select>
    </>
  )
}
