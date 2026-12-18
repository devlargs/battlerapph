/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ImageIcon, Search } from 'lucide-react'
import {
  EVENTS_PAGE_SIZE,
  useEventLeagueFilterOptions,
  useEventsSearch,
} from '#/hooks/use-events'
import {
  DataError,
  eventPath,
  locationPath,
  type EventsSortOption,
} from '@battlerapph/data'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'

function dateParts(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const part = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString('en-US', { timeZone: 'UTC', ...options })
  return {
    day: part({ day: '2-digit' }),
    month: part({ month: 'short' }),
    year: part({ year: 'numeric' }),
  }
}

const eventsRoute = getRouteApi('/_app/events/')

function EventsList() {
  const { q, page, sort: sortBy, league: leagueId } = eventsRoute.useSearch()
  const routeNavigate = eventsRoute.useNavigate()
  const [searchInput, setSearchInput] = useState(q)

  const leagueIdFilter = leagueId || undefined
  const { data: leagues = [] } = useEventLeagueFilterOptions()
  const { data, isLoading, isFetching, isError, error } = useEventsSearch({
    query: q,
    sortBy,
    page,
    leagueId: leagueIdFilter,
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
          search: (prev) => ({ ...prev, q: trimmed, page: 1 }),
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
      search: (prev) => ({
        q: prev.q,
        page: next.page ?? prev.page,
        sort: next.sort ?? prev.sort,
        league: next.league !== undefined ? next.league : prev.league,
      }),
      replace: true,
    })
  }

  const searchParams = { q, sort: sortBy, league: leagueId }
  const hasFilter = Boolean(q || leagueId)

  return (
    <div className="shell py-8 sm:py-12">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">Events</h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            Battle nights and tournament brackets across every league in the
            archive.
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

        <label htmlFor="event-league-filter" className="sr-only">
          League
        </label>
        <select
          id="event-league-filter"
          value={leagueId || 'all'}
          onChange={(e) =>
            updateSearch({
              page: 1,
              league: e.target.value === 'all' ? '' : e.target.value,
            })
          }
          className="h-11 w-full cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:w-48"
        >
          <option value="all">All leagues</option>
          {leagues.map((l) => (
            <option key={l._id} value={l._id}>
              {l.name}
            </option>
          ))}
        </select>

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
          <option value="name_asc">A → Z</option>
          <option value="name_desc">Z → A</option>
        </select>
      </div>

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load events" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingRows rows={10} height="h-20" />
        ) : events.length === 0 ? (
          <EmptyState
            title={q ? `No events match “${q}”` : 'No events found'}
            hint={
              hasFilter
                ? 'Try a different league, or clear the filter to see everything.'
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
              className={`rows border-b border-line transition-opacity duration-[--dur-fast] ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {events.map((event) => {
                const parts = event.date ? dateParts(event.date) : null
                return (
                  <li
                    key={event._id}
                    className="fixture grid-cols-[3.5rem_3rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_4rem_minmax(0,1fr)_auto]"
                  >
                    <div className="flex flex-col items-start border-r border-line pr-3">
                      {parts ? (
                        <>
                          <span className="score text-3xl text-fg">{parts.day}</span>
                          <span className="label mt-1 whitespace-nowrap">
                            {parts.month} {parts.year}
                          </span>
                        </>
                      ) : (
                        <span className="label">TBA</span>
                      )}
                    </div>

                    <div className="aspect-[3/4] w-full overflow-hidden border border-line bg-bg-inset">
                      {event.imageSource ? (
                        <img
                          src={event.imageSource}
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
                      <h2 className="font-display text-xl font-bold uppercase leading-tight text-fg sm:text-2xl">
                        <Link to={eventPath(event)} className="stretched hover:text-accent">
                          <Highlight text={event.name} query={q} />
                        </Link>
                      </h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted sm:hidden">
                        {event.leagueName ? (
                          <span className="strap">{event.leagueName}</span>
                        ) : null}
                        {event.locationId ? (
                          <Link
                            to={locationPath({ _id: event.locationId, slug: null })}
                            className="over-stretched wiki"
                          >
                            Venue
                          </Link>
                        ) : null}
                      </div>
                    </div>

                    <div className="hidden items-center gap-4 sm:flex">
                      {event.locationId ? (
                        <Link
                          to={locationPath({ _id: event.locationId, slug: null })}
                          className="over-stretched wiki text-sm text-fg-muted"
                        >
                          Venue
                        </Link>
                      ) : null}
                      {event.leagueName ? (
                        <span className="strap">{event.leagueName}</span>
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="pt-5">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={totalHits}
                unit={['event', 'events']}
                renderLink={(targetPage, children) => (
                  <Link to="/events" search={{ ...searchParams, page: targetPage }}>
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
