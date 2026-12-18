import { getRouteApi, Link } from '@tanstack/react-router'
import { ImageIcon, Trophy } from 'lucide-react'
import ChampionPictures from '#/components/tournament/ChampionPictures'
import { DataError, tournamentPath, type TournamentHit } from '@battlerapph/data'
import { battleTypeLabel } from '@battlerapph/utils'
import { useTournaments } from '#/hooks/use-tournaments'
import { useHideResults } from '#/hooks/use-hide-results'
import { formatTournamentDates } from '#/lib/tournament-view'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'

const tournamentsRoute = getRouteApi('/_app/tournaments/')

const SELECT_CLASS =
  'h-11 w-full cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:w-48'

function championText(tournament: TournamentHit, hidden: boolean) {
  if (!tournament.champion) return '—'
  if (hidden) return 'Hidden'
  return tournament.champion.map((emcee) => emcee.alias).join(' & ')
}

function TournamentRow({ tournament, hidden }: { tournament: TournamentHit; hidden: boolean }) {
  return (
    <li className="fixture grid-cols-[4rem_minmax(0,1fr)] sm:grid-cols-[5rem_minmax(0,1fr)_auto]">
      <div className="aspect-[3/4] w-full overflow-hidden border border-line bg-bg-inset">
        {tournament.image ? (
          <img
            src={tournament.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {tournament.leagueName ? <span className="strap">{tournament.leagueName}</span> : null}
          <span className="label">{tournament.isComplete ? 'Complete' : 'Ongoing'}</span>
        </div>
        <h2 className="mt-1.5 font-display text-xl font-bold uppercase leading-tight text-fg sm:text-2xl">
          <Link to={tournamentPath(tournament)} className="stretched hover:text-accent">
            {tournament.name}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          {battleTypeLabel(tournament.type)} · {tournament.size} entrants ·{' '}
          {tournament.yearCommenced ? `Commenced ${tournament.yearCommenced} · ` : null}
          {formatTournamentDates(tournament.startDate, tournament.endDate)}
        </p>
        <p className="mt-2 flex items-center gap-2 text-sm text-fg sm:hidden">
          <Trophy className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          {tournament.champion && !hidden ? (
            <ChampionPictures emcees={tournament.champion} size="sm" />
          ) : null}
          {championText(tournament, hidden)}
        </p>
      </div>

      <div className="hidden min-w-[10rem] flex-col items-end sm:flex">
        <span className="label">Champion</span>
        <span className="mt-1.5 flex items-center gap-2.5 font-display text-lg font-bold uppercase text-fg">
          {tournament.champion && !hidden ? (
            <>
              <Trophy className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <ChampionPictures emcees={tournament.champion} size="lg" />
            </>
          ) : null}
          {championText(tournament, hidden)}
        </span>
      </div>
    </li>
  )
}

export default function Tournaments() {
  const { league, year } = tournamentsRoute.useSearch()
  const navigate = tournamentsRoute.useNavigate()
  const { hideResults } = useHideResults()
  const { data, isLoading, isFetching, isError, error } = useTournaments({
    leagueId: league || undefined,
    year: year ? Number(year) : undefined,
  })

  const tournaments = data?.hits ?? []
  const leagues = data?.leagues ?? []
  const years = data?.years ?? []
  const hasFilter = Boolean(league || year)

  const update = (next: { league?: string; year?: string }) =>
    navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })

  const errorMessage =
    error instanceof DataError || error instanceof Error
      ? error.message
      : 'Unable to load tournaments'

  return (
    <div className="shell py-8 sm:py-12">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">Tournaments</h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            League tournaments from the opening round to the champion, bracket by bracket.
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2">
          <span className="score text-5xl text-fg">
            {isLoading && !data ? '-' : tournaments.length.toLocaleString()}
          </span>
          <span className="label">{tournaments.length === 1 ? 'tournament' : 'tournaments'}</span>
        </p>
      </header>

      <div className="flex flex-col gap-2 border-b border-line py-4 sm:flex-row sm:justify-end">
        <label htmlFor="tournament-league-filter" className="sr-only">
          League
        </label>
        <select
          id="tournament-league-filter"
          value={league || 'all'}
          onChange={(e) => update({ league: e.target.value === 'all' ? '' : e.target.value })}
          className={SELECT_CLASS}
        >
          <option value="all">All leagues</option>
          {leagues.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>

        <label htmlFor="tournament-year-filter" className="sr-only">
          Year
        </label>
        <select
          id="tournament-year-filter"
          value={year || 'all'}
          onChange={(e) => update({ year: e.target.value === 'all' ? '' : e.target.value })}
          className={SELECT_CLASS}
        >
          <option value="all">All years</option>
          {years.map((item) => (
            <option key={item} value={String(item)}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load tournaments" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingRows rows={4} height="h-24" />
        ) : tournaments.length === 0 ? (
          <EmptyState
            title={hasFilter ? 'No tournaments match' : 'No tournaments yet'}
            hint={
              hasFilter
                ? 'Try a different league or year, or clear the filters to see everything.'
                : 'Tournaments appear here once they are added to the archive.'
            }
            action={
              hasFilter ? (
                <button
                  type="button"
                  onClick={() => update({ league: '', year: '' })}
                  className="min-h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:bg-fg hover:text-fg-inverse"
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <ul
            className={`rows border-b border-line transition-opacity duration-[--dur-fast] ${
              isFetching ? 'opacity-60' : ''
            }`}
          >
            {tournaments.map((tournament) => (
              <TournamentRow key={tournament._id} tournament={tournament} hidden={hideResults} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
