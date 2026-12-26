import { Link } from '@tanstack/react-router'
import { DataError, type YearBattle } from '@battlerapph/data'
import { EventDate } from '#/components/ui/EventDate'
import { battleTypeLabel } from '@battlerapph/utils'
import BattleYearLinks from '#/components/BattleYearLinks'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { useYearBattles } from '#/hooks/use-battles'
import { groupByEvent, type YearEvent } from '#/lib/battle-years'
import { BATTLES_SEARCH_DEFAULTS } from '#/lib/list-search-params'

const CRUMB_LINK = 'inline-flex min-h-11 items-center transition-colors hover:text-fg'

function YearHeader({ year, battles, events }: { year: number; battles: number; events: number }) {
  return (
    <header>
      <nav aria-label="Breadcrumb">
        <ol className="label flex min-h-11 items-center gap-2 text-fg-muted">
          <li>
            <Link to="/" className={CRUMB_LINK}>
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/battles" search={BATTLES_SEARCH_DEFAULTS} activeOptions={{ exact: true }} className={CRUMB_LINK}>
              Battles
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">
            {year}
          </li>
        </ol>
      </nav>
      <h1 className="mt-(--space-md) font-display text-display-l uppercase leading-[0.85] text-fg">
        {year} battles
      </h1>
      {battles > 0 ? (
        <p className="mt-(--space-sm) max-w-[52ch] text-base leading-normal text-fg-muted">
          {battles.toLocaleString('en-US')} {battles === 1 ? 'battle' : 'battles'} from{' '}
          {events.toLocaleString('en-US')} {events === 1 ? 'event' : 'events'}, newest event first.
          Open one to read the bars in sync with the video.
        </p>
      ) : null}
    </header>
  )
}

function BattleRow({ battle }: { battle: YearBattle }) {
  return (
    <li className="fixture sm:grid-cols-[minmax(0,1fr)_auto]">
      <h3 className="min-w-0 font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
        <Link
          to="/battles/$battleId"
          params={{ battleId: battle.slug ?? battle._id }}
          preload={false}
          className="stretched hover:text-accent"
        >
          {battle.name}
        </Link>
      </h3>
      <p className="tnum text-sm text-fg-muted sm:whitespace-nowrap sm:text-right">
        {battleTypeLabel(battle.type)}
        {battle.youtubeViews > 0 ? ` · ${battle.youtubeViews.toLocaleString('en-US')} views` : null}
      </p>
    </li>
  )
}

function EventCard({ event }: { event: YearEvent }) {
  return (
    <section>
      <div className="section-head">
        <h2 className="min-w-0 [overflow-wrap:anywhere]">
          <Link
            to="/events/$eventId"
            params={{ eventId: event.slug ?? event._id }}
            className="!whitespace-normal hover:text-accent"
          >
            {event.name}
          </Link>
        </h2>
        <p className="tnum text-sm text-fg-muted">
          <EventDate value={event.date} />
        </p>
      </div>
      <ul className="rows border-b border-line">
        {event.battles.map((battle) => (
          <BattleRow key={battle._id} battle={battle} />
        ))}
      </ul>
    </section>
  )
}

export default function BattleYear({ year }: { year: number }) {
  const { data, isLoading, isError, error } = useYearBattles(year)
  const battles = data ?? []
  const events = groupByEvent(battles)

  return (
    <div className="shell pb-(--space-3xl) pt-(--space-lg)">
      <YearHeader year={year} battles={battles.length} events={events.length} />

      <div className="flex flex-col gap-(--space-2xl) pt-(--space-2xl)">
        {isError ? (
          <ErrorState
            title="Could not load battles"
            message={error instanceof DataError || error instanceof Error ? error.message : ''}
          />
        ) : isLoading ? (
          <LoadingRows rows={8} height="h-14" />
        ) : events.length === 0 ? (
          <EmptyState title={`No battles from ${year}`} hint="Pick another year below." />
        ) : (
          events.map((event) => <EventCard key={event._id} event={event} />)
        )}
        <BattleYearLinks currentYear={year} />
      </div>
    </div>
  )
}
