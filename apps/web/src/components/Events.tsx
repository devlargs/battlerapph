/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Calendar, ImageIcon, Search } from 'lucide-react'
import {
  EVENTS_PAGE_SIZE,
  useEventLeagueFilterOptions,
  useEventsSearch,
} from '#/hooks/use-events'
import { MeilisearchError } from '#/services/meilisearch/client'
import { formatEventDate, type EventsSortOption } from '#/services/meilisearch/events'
import { eventPath } from '#/services/meilisearch/omnisearch'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'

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
    error instanceof MeilisearchError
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
    <div className="shell py-8">
      <header className="border-b border-line-strong pb-6">
        <p className="label text-fg-subtle">Directory</p>
        <h1 className="mt-2 font-display text-display-s text-fg">Events</h1>
        <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
          Battle nights and tournament brackets across every league in the
          archive.
        </p>
      </header>

      {/* Toolbar */}
      <div className="sticky top-16 z-30 -mx-4 mb-px flex flex-col gap-3 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:flex-row lg:items-center lg:px-8">
        <div className="relative min-w-0 flex-1 lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            id="event-search-field"
            type="text"
            aria-label="Filter events"
            placeholder="Filter events…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full border border-line bg-surface py-2 pl-9 pr-3 text-sm text-fg outline-none transition-colors focus:border-line-strong"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex shrink-0 items-center gap-2">
            <label htmlFor="event-league-filter" className="label whitespace-nowrap text-fg-subtle">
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
              className="max-w-[10rem] cursor-pointer truncate border border-line bg-surface px-2 py-2 text-xs text-fg outline-none transition-colors focus:border-line-strong"
            >
              <option value="all">All leagues</option>
              {leagues.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label htmlFor="event-sort" className="label whitespace-nowrap text-fg-subtle">
              Sort
            </label>
            <select
              id="event-sort"
              value={sortBy}
              onChange={(e) =>
                updateSearch({ page: 1, sort: e.target.value as EventsSortOption })
              }
              className="cursor-pointer border border-line bg-surface px-2 py-2 text-xs text-fg outline-none transition-colors focus:border-line-strong"
            >
              <option value="date_desc">Newest first</option>
              <option value="date_asc">Oldest first</option>
              <option value="name_asc">A → Z</option>
              <option value="name_desc">Z → A</option>
            </select>
          </div>

          <span className="tnum shrink-0 text-2xs uppercase tracking-label text-fg-subtle">
            {isLoading && !data
              ? '—'
              : `${totalHits.toLocaleString()} result${totalHits === 1 ? '' : 's'}`}
          </span>
        </div>
      </div>

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load events" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingRows rows={10} height="h-16" />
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
                  className="whitespace-nowrap border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul
              className={`rows border-y border-line transition-opacity duration-[--dur-fast] ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {events.map((event) => (
                <li key={event._id}>
                  <Link
                    to={eventPath(event)}
                    className="group flex items-center gap-3 py-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface sm:gap-4"
                  >
                    <div className="h-14 w-20 shrink-0 overflow-hidden bg-bg-inset sm:h-16 sm:w-24">
                      {event.imageSource ? (
                        <img
                          src={event.imageSource}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      {event.leagueName ? (
                        <span className="label block truncate text-accent">
                          {event.leagueName}
                        </span>
                      ) : null}
                      <h2 className="mt-1 truncate font-display text-lg text-fg transition-colors group-hover:text-accent sm:text-xl">
                        <Highlight text={event.name} query={q} />
                      </h2>
                    </div>

                    {event.date ? (
                      <span className="tnum hidden shrink-0 items-center gap-1.5 text-2xs uppercase tracking-label text-fg-subtle sm:flex">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatEventDate(event.date)}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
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
