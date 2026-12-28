import { getRouteApi, Link } from '@tanstack/react-router'
import { ImageIcon, Trophy } from 'lucide-react'
import ChampionPictures from '#/components/tournament/ChampionPictures'
import ChampionsTable from '#/components/tournament/ChampionsTable'
import { DataError, leagueHandle, tournamentPath, type TournamentHit } from '@battlerapph/data'
import { battleTypeLabel } from '@battlerapph/utils'
import { useTournaments } from '#/hooks/use-tournaments'
import { useHideResults } from '#/hooks/use-hide-results'
import { championText, formatTournamentDates } from '#/lib/tournament-view'
import { EmptyState, ErrorState } from '#/components/ui/state'
import LeagueLink from '#/components/ui/LeagueLink'
import { Img } from '#/components/ui/Img'

const tournamentsRoute = getRouteApi('/_app/tournaments/')

const SELECT_CLASS =
  'h-11 w-full cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:w-48'

const GRID_CLASS =
  'grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[repeat(2,minmax(0,1fr))] sm:gap-5 xl:grid-cols-[repeat(3,minmax(0,1fr))]'

const CLEAR_CLASS =
  'min-h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:bg-fg hover:text-fg-inverse'

function TournamentCard({ tournament, hidden }: { tournament: TournamentHit; hidden: boolean }) {
  const champion = championText(tournament, hidden)
  const showPictures = Boolean(tournament.champion && !hidden)
  return (
    <li className="group relative flex min-w-0 flex-col border border-line bg-bg transition-colors duration-[--dur-fast] hover:border-line-strong focus-within:border-fg">
      <div className="relative aspect-[2/1] overflow-hidden border-b border-line bg-bg-inset bg-[image:var(--hatch)]">
        {tournament.image ? (
          <Img src={tournament.image} alt={tournament.name} width={480} height={240} className="h-full w-full object-contain object-center" />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {tournament.leagueName ? (
            <LeagueLink
              id={tournament.leagueId}
              slug={tournament.leagueSlug}
              name={tournament.leagueName}
              className="over-stretched strap transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
              plainClassName="strap"
            />
          ) : null}
          {tournament.isComplete ? (
            <span className="label">Complete</span>
          ) : (
            <span className="strap strap-accent">Ongoing</span>
          )}
        </div>
        <h3 className="mt-2 min-w-0 font-display text-lg font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere] sm:text-2xl">
          <Link to={tournamentPath(tournament)} className="stretched group-hover:text-accent">
            {tournament.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-fg-muted sm:text-sm">
          {battleTypeLabel(tournament.type)} · {tournament.size} entrants
        </p>
        <p className="mt-0.5 text-xs text-fg-muted sm:text-sm">
          {tournament.yearCommenced ? `Commenced ${tournament.yearCommenced} · ` : null}
          {formatTournamentDates(tournament.startDate, tournament.endDate)}
        </p>

        <div className="mt-auto pt-3 sm:pt-4">
          <div className="result-line flex items-center gap-2.5 border-t border-line pt-3">
            {showPictures && tournament.champion ? (
              <>
                <span className="sm:hidden">
                  <ChampionPictures emcees={tournament.champion} size="sm" />
                </span>
                <span className="hidden sm:block">
                  <ChampionPictures emcees={tournament.champion} size="md" />
                </span>
              </>
            ) : null}
            <span className="flex min-w-0 flex-col">
              <span className="label flex items-center gap-1.5">
                <Trophy className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
                Champion
              </span>
              <span className="mt-1 truncate font-display text-base font-bold uppercase leading-none text-fg sm:text-lg">
                {champion}
              </span>
            </span>
          </div>
        </div>
      </div>
    </li>
  )
}

function LoadingCards() {
  return (
    <div className={GRID_CLASS} role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border border-line">
          <div className="aspect-[2/1] animate-pulse bg-surface-2" />
          <div className="space-y-2 p-3 sm:p-4">
            <div className="h-3 w-16 animate-pulse bg-surface-2" />
            <div className="h-5 w-3/4 animate-pulse bg-surface-2" />
            <div className="h-3 w-1/2 animate-pulse bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Tournaments() {
  const { league, year } = tournamentsRoute.useSearch()
  const { leagueId } = tournamentsRoute.useLoaderData()
  const navigate = tournamentsRoute.useNavigate()
  const { hideResults } = useHideResults()
  const { data, isLoading, isFetching, isError, error } = useTournaments({
    leagueId,
    year: year || undefined,
  })

  const tournaments = data?.hits ?? []
  const leagues = data?.leagues ?? []
  const years = data?.years ?? []
  const hasFilter = Boolean(league || year)

  const update = (next: { league?: string; year?: number }) =>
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

      <div className="flex flex-col gap-2 border-b border-line py-4 sm:flex-row sm:items-center">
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
            <option key={item._id} value={leagueHandle(item)}>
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
          onChange={(e) => update({ year: e.target.value === 'all' ? 0 : Number(e.target.value) })}
          className={SELECT_CLASS}
        >
          <option value="all">All years</option>
          {years.map((item) => (
            <option key={item} value={String(item)}>
              {item}
            </option>
          ))}
        </select>

        {hasFilter ? (
          <button
            type="button"
            onClick={() => update({ league: '', year: 0 })}
            className="min-h-11 self-start whitespace-nowrap px-2 text-sm text-fg-muted underline underline-offset-4 transition-colors hover:text-fg sm:self-auto"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load tournaments" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingCards />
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
                  onClick={() => update({ league: '', year: 0 })}
                  className={CLEAR_CLASS}
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div
            className={`transition-opacity duration-[--dur-fast] ${isFetching ? 'opacity-60' : ''}`}
          >
            <ChampionsTable tournaments={tournaments} hidden={hideResults} />
            <section aria-labelledby="brackets-heading">
              <div className="section-head">
                <h2 id="brackets-heading">Brackets</h2>
              </div>
              <ul className={GRID_CLASS}>
                {tournaments.map((tournament) => (
                  <TournamentCard
                    key={tournament._id}
                    tournament={tournament}
                    hidden={hideResults}
                  />
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
