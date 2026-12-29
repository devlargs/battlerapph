import { useMemo, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Eye, EyeOff, ImageIcon, PenLine } from 'lucide-react'
import { DataError, tournamentPath, type TournamentNeighbour } from '@battlerapph/data'
import { battleTypeLabel } from '@battlerapph/utils'
import { useTournamentDetail } from '#/hooks/use-tournaments'
import { useHideResults } from '#/hooks/use-hide-results'
import { buildBracketView, formatTournamentDates, tournamentSummary } from '#/lib/tournament-view'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import Bracket from '#/components/tournament/Bracket'
import ChampionPlates from '#/components/tournament/ChampionPlates'
import { SuggestFactsCorrectionDialog } from '#/components/battle/SuggestFactsCorrectionDialog'
import { tournamentFactChoices } from '#/lib/tournament-facts'
import LeagueLink from '#/components/ui/LeagueLink'
import { LastUpdatedBy } from '#/components/ui/LastUpdatedBy'
import { Img } from '#/components/ui/Img'
import NeighbourLinks from '#/components/ui/NeighbourLinks'

const toNeighbour = (tournament: TournamentNeighbour | null) =>
  tournament ? { path: tournamentPath(tournament), name: tournament.name } : null

function BackLink() {
  return (
    <Link
      to="/tournaments"
      search={{ league: '', year: 0 }}
      className="label inline-flex min-h-11 items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      All tournaments
    </Link>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="label">{label}</dt>
      <dd className="mt-1.5 text-base text-fg">{children}</dd>
    </div>
  )
}

export default function TournamentDetail({ tournamentId }: { tournamentId: string }) {
  const { data: tournament, isLoading, isError, error } = useTournamentDetail(tournamentId)
  const { hideResults } = useHideResults()
  const [revealedId, setRevealedId] = useState<string | null>(null)
  const [isCorrecting, setIsCorrecting] = useState(false)
  const isRevealed = Boolean(tournament) && revealedId === tournament?._id
  const hidden = hideResults && !isRevealed

  const view = useMemo(
    () => (tournament ? buildBracketView(tournament, hidden) : null),
    [tournament, hidden],
  )

  if (isLoading) {
    return (
      <div className="shell py-10" role="status" aria-live="polite">
        <span className="sr-only">Loading tournament…</span>
        <LoadingRows rows={6} height="h-20" />
      </div>
    )
  }

  if (isError || !tournament || !view) {
    return (
      <div className="shell py-16">
        {isError ? (
          <ErrorState
            title="Could not load this tournament"
            message={error instanceof DataError || error instanceof Error ? error.message : ''}
          />
        ) : (
          <EmptyState
            title="Tournament not found"
            hint="This tournament is not in the archive, or the link is out of date."
          />
        )}
        <div className="mt-5">
          <BackLink />
        </div>
      </div>
    )
  }

  const hasResults = tournament.matches.some((match) => match.winnerSide)
  const resultsHidden = hidden && hasResults
  const shownChampion = resultsHidden ? null : view.champion
  const summary = resultsHidden ? null : tournamentSummary(tournament, view)
  const championName =
    resultsHidden
      ? 'Hidden'
      : view.champion
        ? view.champion.map((emcee) => emcee.alias).join(' & ')
        : '—'

  return (
    <div className="pb-16">
      <header className="border-b-[3px] border-fg">
        <div className="shell pb-8 pt-4 sm:pb-10">
          <BackLink />
          <div className="mt-4 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:grid-rows-[auto_1fr] sm:gap-x-8">
            <div className="aspect-[3/4] w-full self-start overflow-hidden sm:row-span-2 border border-line bg-bg-inset bg-[image:var(--hatch)]">
              {tournament.image ? (
                <Img src={tournament.image} alt={tournament.name} width={300} height={400} priority className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-fg-subtle" aria-hidden="true" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              {tournament.league ? (
                <LeagueLink
                  id={tournament.league._id}
                  slug={tournament.league.slug}
                  name={tournament.league.name}
                  className="strap transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
                />
              ) : null}
              <h1 className="mt-3 font-display text-display-s uppercase text-fg">
                {tournament.name}
              </h1>
            </div>
            <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
              {shownChampion ? (
                <ChampionPlates
                  emcees={shownChampion}
                  className={`mb-6 ${isRevealed ? '' : 'result-line'}`}
                />
              ) : null}
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-10">
                <Fact label="Format">
                  {battleTypeLabel(tournament.type)} · {tournament.size} entrants
                </Fact>
                <Fact label="Commenced">{tournament.yearCommenced ?? '—'}</Fact>
                <Fact label="Dates">
                  {formatTournamentDates(tournament.startDate, tournament.endDate)}
                </Fact>
                <Fact label="Status">{tournament.isComplete ? 'Complete' : 'Ongoing'}</Fact>
                {shownChampion ? null : <Fact label="Champion">{championName}</Fact>}
              </dl>

              <button
                type="button"
                onClick={() => setIsCorrecting(true)}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-fg-muted underline decoration-line-strong underline-offset-4 transition-colors duration-[--dur-fast] ease-out hover:text-fg hover:decoration-fg"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                Suggest a correction
              </button>
            </div>
          </div>
        </div>
      </header>

      {isCorrecting ? (
        <SuggestFactsCorrectionDialog
          page="tournament"
          pageId={tournament._id}
          choices={tournamentFactChoices(tournament, { champion: championName, resultsHidden })}
          onClose={() => setIsCorrecting(false)}
        />
      ) : null}

      <div className="shell pt-10">
        <section>
          <div className="section-head">
            <h2>The bracket</h2>
          </div>
          {summary ? (
            <p
              className={`mb-6 max-w-[65ch] text-base text-fg [overflow-wrap:anywhere] ${isRevealed ? '' : 'result-line'}`}
            >
              {summary}
            </p>
          ) : null}
          {resultsHidden ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-line bg-surface bg-[image:var(--hatch)] px-4 py-3">
              <p className="flex items-center gap-2 text-sm text-fg">
                <EyeOff className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                Results are hidden.
              </p>
              <button
                type="button"
                onClick={() => setRevealedId(tournament._id)}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                Reveal results
              </button>
            </div>
          ) : null}
          <Bracket
            size={tournament.size}
            view={view}
            champion={shownChampion}
            championLabel={championName}
          />
          <NeighbourLinks
            kind="tournament"
            previous={toNeighbour(tournament.previous)}
            next={toNeighbour(tournament.next)}
          />
        </section>
      </div>
      <LastUpdatedBy recordId={tournament._id} />
    </div>
  )
}
