import { Link } from '@tanstack/react-router'
import { ImageIcon } from 'lucide-react'
import { leaguePath, type LeagueListItem } from '@battlerapph/data'
import { stripHtml } from '@battlerapph/utils'
import { Img } from '#/components/ui/Img'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { useLeagues } from '#/hooks/use-leagues'

function activeYears({ firstEventYear: first, lastEventYear: last }: LeagueListItem) {
  if (!first || !last) return null
  return first === last ? `Events in ${first}` : `Events from ${first} to ${last}`
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-w-0 flex-col-reverse justify-end gap-1.5">
      <dt className="label">{label}</dt>
      <dd className="score text-2xl text-fg sm:text-3xl">{value.toLocaleString('en-US')}</dd>
    </div>
  )
}

function LeagueLogo({ league, priority }: { league: LeagueListItem; priority: boolean }) {
  return (
    <div className="flex h-20 w-full items-center justify-center overflow-hidden border border-line bg-bg-inset bg-[image:var(--hatch)] sm:h-28">
      {league.image ? (
        <Img
          src={league.image}
          decorative
          width={160}
          height={112}
          priority={priority}
          className="h-auto max-h-full w-auto max-w-full object-contain"
        />
      ) : (
        <ImageIcon className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
      )}
    </div>
  )
}

function LeagueRow({ league, priority }: { league: LeagueListItem; priority: boolean }) {
  const years = activeYears(league)
  const about = stripHtml(league.about ?? '').trim()
  return (
    <li className="fixture grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-4 py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6 lg:grid-cols-[10rem_minmax(0,1fr)_20rem] lg:gap-x-10">
      <LeagueLogo league={league} priority={priority} />
      <div className="contents min-w-0 sm:block">
        <div className="min-w-0">
          <h2 className="font-display text-3xl font-extrabold uppercase leading-none text-fg [overflow-wrap:anywhere] sm:text-4xl">
            <Link to={leaguePath(league)} className="stretched hover:text-accent">
              {league.name}
            </Link>
          </h2>
          {years ? <p className="tnum mt-2 text-sm text-fg-muted">{years}</p> : null}
        </div>
        {about ? (
          <p className="col-span-full line-clamp-3 max-w-measure text-base leading-normal text-fg-muted sm:mt-3">
            {about}
          </p>
        ) : null}
      </div>
      <dl className="col-span-full grid grid-cols-3 gap-4 sm:col-span-1 sm:col-start-2 lg:col-start-auto">
        <Count label="Events" value={league.eventCount} />
        <Count label="Battles" value={league.battleCount} />
        <Count label="Emcees" value={league.emceeCount} />
      </dl>
    </li>
  )
}

function LeagueList() {
  const { data: leagues, isLoading, isError, error, refetch } = useLeagues()

  if (isError) {
    return (
      <div className="pt-6">
        <ErrorState
          title="Could not load leagues"
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  if (isLoading) return <LoadingRows rows={3} height="h-36" />

  if (!leagues?.length) {
    return (
      <div className="pt-6">
        <EmptyState title="No leagues yet" hint="Leagues appear here once the archive has one." />
      </div>
    )
  }

  return (
    <ul className="rows border-b border-line">
      {leagues.map((league, index) => (
        <LeagueRow key={league._id} league={league} priority={index === 0} />
      ))}
    </ul>
  )
}

export default function Leagues() {
  const total = useLeagues().data?.length

  return (
    <div className="shell py-8 sm:py-10">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">Leagues</h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            The leagues that put on the battles in this archive. Open one for its
            events, tournaments and most watched battles.
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2">
          <span className="score text-5xl text-fg">{total ?? '-'}</span>
          <span className="label">{total === 1 ? 'league' : 'leagues'}</span>
        </p>
      </header>

      <LeagueList />
    </div>
  )
}
