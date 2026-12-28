/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Eye, ImageIcon, Search } from 'lucide-react'
import {
  EVENTS_PAGE_SIZE,
  useEventsSearch,
} from '#/hooks/use-events'
import {
  DataError,
  eventPath,
  locationPath,
  type EventHit,
  type EventsSortOption,
} from '@battlerapph/data'
import { formatViewCount } from '@battlerapph/utils'
import EventYearLinks from '#/components/EventYearLinks'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState } from '#/components/ui/state'
import { EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import LeagueFilter from '#/components/ui/LeagueFilter'
import LeagueLink from '#/components/ui/LeagueLink'
import { EventDate } from '#/components/ui/EventDate'
import { Img } from '#/components/ui/Img'

const PHONE_ROW_SIZE = 2

const GRID_CLASS =
  'grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))] sm:gap-4 lg:grid-cols-[repeat(4,minmax(0,1fr))] lg:gap-5'

function EventCard({
  event,
  query,
  eager,
  showViews,
}: {
  event: EventHit
  query: string
  eager: boolean
  showViews: boolean
}) {
  const totalViews = event.totalViews ?? 0

  return (
    <li className="group relative flex min-w-0 flex-col border border-line bg-bg transition-colors duration-[--dur-fast] hover:border-line-strong focus-within:border-fg">
      <div className="relative aspect-video overflow-hidden border-b border-line bg-bg-inset bg-[image:var(--hatch)]">
        {event.imageSource ? (
          <Img src={event.cardImage ?? event.imageSource} alt={event.name} width={320} height={180} eager={eager} className="h-full w-full object-contain object-center motion-safe:transition-transform motion-safe:duration-[--dur-slow] motion-safe:ease-[--curve-out] motion-safe:group-hover:scale-[1.03]" />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {event.leagueName ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <LeagueLink
              id={event.leagueId}
              slug={event.leagueSlug}
              name={event.leagueName}
              className="over-stretched strap transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
              plainClassName="strap"
            />
          </div>
        ) : null}
        <h2 className="mt-2 min-w-0 font-display text-lg font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere] sm:text-2xl">
          <Link to={eventPath(event)} className="stretched group-hover:text-accent">
            <Highlight text={event.name} query={query} />
          </Link>
        </h2>

        {showViews && totalViews > 0 ? (
          <p
            className="mt-2 flex items-center gap-1.5 text-sm text-fg-muted"
            title={`${totalViews.toLocaleString('en-US')} views on YouTube`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
            <span className="tnum">{formatViewCount(totalViews)}</span>
          </p>
        ) : null}

        <div className="mt-auto pt-3 sm:pt-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-3 text-xs text-fg-muted sm:text-sm">
            <EventDate value={event.date} fallback="Date TBA" className="label" />
            {event.locationId ? (
              <Link
                to={locationPath({ _id: event.locationId, slug: event.locationSlug })}
                className="over-stretched wiki min-w-0 truncate"
              >
                {event.locationName ?? 'Venue'}
              </Link>
            ) : null}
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
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="border border-line">
          <div className="aspect-video animate-pulse bg-surface-2" />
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

const eventsRoute = getRouteApi('/_app/events/')

function EventsList() {
  const { q, page, sort: sortBy, league: leagueId, year } = eventsRoute.useSearch()
  const routeNavigate = eventsRoute.useNavigate()
  const [searchInput, setSearchInput] = useState(q)

  const leagueIdFilter = leagueId || undefined
  const { data, isLoading, isFetching, isError, error } = useEventsSearch({
    query: q,
    sortBy,
    page,
    leagueId: leagueIdFilter,
    year: year || undefined,
  })

  const events = data?.hits ?? []
  const totalHits = data?.totalHits ?? 0
  const totalPages = Math.max(1, Math.ceil(totalHits / EVENTS_PAGE_SIZE))

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load events'

  useEffect(() => {
    setSearchInput(q)
  }, [q])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim()
      if (trimmed !== q) {
        routeNavigate({
          search: (prev) => ({ ...prev, q: trimmed, page: 1, year: 0 }),
          replace: true,
        })
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, q, routeNavigate])

  const updateSearch = (next: {
    page?: number
    sort?: EventsSortOption
    league?: string
  }) => {
    routeNavigate({
      search: (prev) => ({ ...prev, ...next, year: 0 }),
      replace: true,
    })
  }

  const searchParams = { q, sort: sortBy, league: leagueId, year }
  const hasFilter = Boolean(q || leagueId || year)
  const isWholeList = !q && !year && sortBy === EVENTS_SEARCH_DEFAULTS.sort

  return (
    <div className="shell py-8 sm:py-12">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">
            {year ? `${year} events` : 'Events'}
          </h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            {year
              ? `Every battle night ${leagueId ? 'this league' : 'in the archive'} held in ${year}, newest first.`
              : 'Battle nights and tournament brackets across every league in the archive.'}
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2">
          <span className="score text-5xl text-fg">
            {isLoading && !data ? '-' : totalHits.toLocaleString()}
          </span>
          <span className="label">{totalHits === 1 ? 'result' : 'results'}</span>
        </p>
      </header>

      <div className="grid grid-cols-1 gap-2 border-b border-line py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            id="event-search-field"
            type="text"
            aria-label="Filter events"
            placeholder="Filter events…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-11 w-full border border-line-strong bg-surface pl-10 pr-3 text-base text-fg outline-none transition-colors focus:border-fg"
          />
        </div>

        <LeagueFilter
          id="event-league-filter"
          value={leagueId}
          onChange={(league) => updateSearch({ page: 1, league })}
          className="w-full sm:w-48"
        />

        <label htmlFor="event-sort" className="sr-only">
          Sort
        </label>
        <select
          id="event-sort"
          value={sortBy}
          onChange={(e) =>
            updateSearch({ page: 1, sort: e.target.value as EventsSortOption })
          }
          className="h-11 w-full cursor-pointer border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:w-40"
        >
          <option value="date_desc">Newest first</option>
          <option value="date_asc">Oldest first</option>
          <option value="views_desc">Most viewed</option>
          <option value="name_asc">A → Z</option>
          <option value="name_desc">Z → A</option>
        </select>
      </div>

      {q ? null : <EventYearLinks currentYear={year} leagueId={leagueId} isWholeList={isWholeList} />}

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load events" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingCards />
        ) : events.length === 0 ? (
          <EmptyState
            title={q ? `No events match “${q}”` : year ? `No events from ${year}` : 'No events found'}
            hint={
              hasFilter
                ? 'Try a different year or league, or clear the filter to see everything.'
                : 'Events appear here once they are added to the archive.'
            }
            action={
              hasFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('')
                    updateSearch({ page: 1, league: '' })
                  }}
                  className="min-h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:bg-fg hover:text-fg-inverse"
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul
              className={`${GRID_CLASS} transition-opacity duration-[--dur-fast] ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {events.map((event, i) => (
                <EventCard
                  key={event._id}
                  event={event}
                  query={q}
                  eager={i < PHONE_ROW_SIZE}
                  showViews={sortBy === 'views_desc'}
                />
              ))}
            </ul>

            <div className="pt-5">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={totalHits}
                unit={['event', 'events']}
                renderLink={(targetPage, children) => (
                  <Link to="/events" search={{ ...searchParams, page: targetPage }} activeOptions={{ exact: true }}>
                    {children}
                  </Link>
                )}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Events() {
  return <EventsList />
}
