/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Calendar, Search, Loader2, ImageIcon } from 'lucide-react'
import {
  EVENTS_PAGE_SIZE,
  useEventLeagueFilterOptions,
  useEventsSearch,
} from '#/hooks/use-events'
import { MeilisearchError } from '#/services/meilisearch/client'
import { formatEventDate, type EventsSortOption } from '#/services/meilisearch/events'
import { eventPath } from '#/services/meilisearch/omnisearch'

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Events Database
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Historical repository cataloging marquee battle nights across leagues and tournament brackets.
        </p>
      </div>

      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-2xl font-sans">
        <div className="relative w-full lg:max-w-xs shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            id="event-search-field"
            type="text"
            placeholder="SEARCH EVENTS..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-none pl-9 pr-4 py-2.5 text-[10px] uppercase tracking-wider text-white placeholder-white/20 focus:outline-none focus:border-accent/40 transition-all"
          />
        </div>

        <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-3 items-center justify-end">
          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">
              League:
            </span>
            <select
              id="event-league-filter"
              value={leagueId || 'all'}
              onChange={(e) =>
                updateSearch({
                  page: 1,
                  league: e.target.value === 'all' ? '' : e.target.value,
                })
              }
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px]"
            >
              <option value="all">All Leagues</option>
              {leagues.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-white/40 font-mono text-[10px] uppercase tracking-wider font-semibold">
              Sort by:
            </span>
            <select
              id="event-sort"
              value={sortBy}
              onChange={(e) =>
                updateSearch({ page: 1, sort: e.target.value as EventsSortOption })
              }
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[160px]"
            >
              <option value="date_desc">Most Recent Date</option>
              <option value="date_asc">Oldest First</option>
              <option value="name_asc">Alphabetical (A-Z)</option>
              <option value="name_desc">Alphabetical (Z-A)</option>
            </select>
          </div>
        </div>
      </div>

      {isError ? (
        <div className="py-16 text-center text-red-400/90 font-mono text-[10px] uppercase tracking-widest px-4">
          {errorMessage}
        </div>
      ) : isLoading && !data ? (
        <div className="flex items-center justify-center gap-2 py-20 text-gray-500 text-xs uppercase tracking-widest">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          Loading events…
        </div>
      ) : events.length === 0 ? (
        <div className="py-16 text-center text-white/40 font-mono text-[10px] uppercase tracking-widest">
          No events found. Try adjusting search or filters.
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${isFetching ? 'opacity-70' : ''}`}
          >
            {events.map((event) => (
              <Link
                key={event._id}
                to={eventPath(event)}
                className="bg-[#0f0f11] border border-white/10 hover:border-white/20 rounded-none overflow-hidden transition-all cursor-pointer flex flex-col justify-between group shadow-xl"
              >
                <div>
                  <div className="aspect-[4/3] bg-black relative overflow-hidden">
                    {event.imageSource ? (
                      <img
                        src={event.imageSource}
                        alt={event.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/5">
                        <ImageIcon className="w-10 h-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  </div>

                  <div className="p-5 space-y-2 overflow-hidden">
                    {event.leagueName ? (
                      <span className="font-mono text-[9px] text-accent uppercase tracking-widest font-black leading-none block">
                        {event.leagueName}
                      </span>
                    ) : null}
                    <h3 className="font-serif italic text-base font-bold text-white group-hover:text-accent transition-colors line-clamp-2">
                      {event.name}
                    </h3>
                    {event.date ? (
                      <p className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-1 uppercase font-semibold tracking-wide">
                        <Calendar className="w-3.5 h-3.5 text-accent shrink-0" />
                        {formatEventDate(event.date)}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="p-4 bg-black/45 border-t border-white/10 flex justify-between items-center text-xs text-gray-400">
                  <span className="font-mono text-[9px] uppercase tracking-wider">
                    {formatEventDate(event.date)}
                  </span>
                  <span className="text-accent group-hover:underline font-bold uppercase tracking-widest text-[9px] flex items-center gap-1">
                    View Event &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[10px] uppercase tracking-widest">
              <span className="text-white/40">
                {totalHits.toLocaleString()} event{totalHits === 1 ? '' : 's'}
              </span>
              <div className="flex items-center gap-2">
                {page <= 1 ? (
                  <span className="px-3 py-1.5 bg-white/5 border border-white/10 opacity-40 text-white cursor-not-allowed">
                    Previous
                  </span>
                ) : (
                  <Link
                    to="/events"
                    search={{ ...searchParams, page: page - 1 }}
                    className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors"
                  >
                    Previous
                  </Link>
                )}
                <span className="text-white/60 px-2">
                  {page} / {totalPages}
                </span>
                {page >= totalPages ? (
                  <span className="px-3 py-1.5 bg-white/5 border border-white/10 opacity-40 text-white cursor-not-allowed">
                    Next
                  </span>
                ) : (
                  <Link
                    to="/events"
                    search={{ ...searchParams, page: page + 1 }}
                    className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors"
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Events() {
  return <EventsList />
}
