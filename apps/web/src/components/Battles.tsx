/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Search, Eye, Calendar, Loader2, User } from 'lucide-react'
import { BATTLES_PAGE_SIZE, useBattlesSearch } from '#/hooks/use-battles'
import {
  battleFormatLabel,
  battleYoutubeThumbnail,
  formatBattleDate,
  type BattlesSortOption,
} from '#/services/meilisearch/battles'
import { MeilisearchError } from '#/services/meilisearch/client'
import { battlePath } from '#/services/meilisearch/omnisearch'

const battlesRoute = getRouteApi('/_app/battles/')

export default function Battles() {
  const { q, page, sort: sortBy } = battlesRoute.useSearch()
  const navigate = battlesRoute.useNavigate()
  const [searchInput, setSearchInput] = useState(q)

  const { data, isLoading, isFetching, isError, error } = useBattlesSearch({
    query: q,
    sortBy,
    page,
  })

  const battles = data?.hits ?? []
  const totalHits = data?.totalHits ?? 0
  const totalPages = Math.max(1, Math.ceil(totalHits / BATTLES_PAGE_SIZE))

  const errorMessage =
    error instanceof MeilisearchError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load battles'

  useEffect(() => {
    setSearchInput(q)
  }, [q])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim()
      if (trimmed !== q) {
        navigate({
          search: (prev) => ({ ...prev, q: trimmed, page: 1 }),
          replace: true,
        })
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, q, navigate])

  const updateSearch = (next: { page?: number; sort?: BattlesSortOption }) => {
    navigate({
      search: (prev) => ({
        q: prev.q,
        page: next.page ?? prev.page,
        sort: next.sort ?? prev.sort,
        league: '',
        event: '',
      }),
      replace: true,
    })
  }

  const searchParams = { q, sort: sortBy, league: '', event: '' }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Rap Battles Directory
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Dive into synchronized transcripts of iconic battles. Filter by league or tournament, sort by view counts, and enter active pen analysis.
        </p>
      </div>

      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-2xl">
        <div className="relative w-full lg:max-w-xs shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35" />
          <input
            id="battle-search-input"
            type="text"
            placeholder="SEARCH MATCHUPS, LEAGUES..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-none pl-9 pr-4 py-2.5 text-[10px] uppercase tracking-wider text-white placeholder-white/20 focus:outline-none focus:border-accent/40 transition-all font-sans"
          />
        </div>

        <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-3 items-center justify-end font-sans">
          {/* League filter — re-enable when filter options are ready
          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">
              League:
            </span>
            <select
              id="league-filter-select"
              value={leagueId || 'all'}
              onChange={(e) => handleLeagueChange(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px] font-sans"
            >
              <option value="all">All Leagues</option>
              {leagues.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          */}

          {/* Event filter — re-enable when filter options are ready
          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">
              Event:
            </span>
            <select
              id="event-filter-select"
              value={eventId || 'all'}
              onChange={(e) => handleEventChange(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px] font-sans"
            >
              <option value="all">All Events</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.name}
                </option>
              ))}
            </select>
          </div>
          */}

          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">
              Sort by:
            </span>
            <select
              id="battle-sort-select"
              value={sortBy}
              onChange={(e) =>
                updateSearch({
                  page: 1,
                  sort: e.target.value as BattlesSortOption,
                })
              }
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px] font-sans"
            >
              <option value="highest_viewed">Highest Viewed</option>
              <option value="recent">Most Recent</option>
            </select>
          </div>
        </div>
      </div>

      {isError ? (
        <div className="py-16 text-center text-red-400/90 font-mono text-[10px] uppercase tracking-widest px-4">
          {errorMessage}
        </div>
      ) : isLoading && !data ? (
        <div className="flex items-center justify-center gap-2 py-20 text-gray-500 font-sans text-xs uppercase tracking-widest">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          Loading battles…
        </div>
      ) : battles.length === 0 ? (
        <div className="col-span-full py-20 text-center text-white/40 font-mono text-[10px] uppercase tracking-widest">
          No battles found matching current query or filter selections.
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${isFetching ? 'opacity-70' : ''}`}
          >
            {battles.map((battle) => {
              const thumbnail = battleYoutubeThumbnail(battle.youtubeId)
              const emceeNames = battle.emceeAliases ?? []
              const emceeImages = (battle.emceeImageSources ?? []).filter(
                (src): src is string => !!src?.trim(),
              )

              return (
                <Link
                  key={battle._id}
                  to={battlePath(battle)}
                  className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-accent/35 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    {thumbnail ? (
                      <img
                        src={thumbnail}
                        alt={battle.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/5">
                        <User className="w-10 h-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                    <span className="absolute top-3 left-3 font-mono text-[9px] bg-accent text-black font-black px-2 py-0.5 rounded-none uppercase tracking-wider shadow-lg">
                      {battleFormatLabel(battle.type)} MATCH
                    </span>

                    <span className="absolute bottom-3 right-3 font-mono text-[9px] text-gray-300 bg-black/60 border border-white/10 px-2 py-0.5 rounded-none backdrop-blur-sm flex items-center gap-1 uppercase">
                      <Eye className="w-3.5 h-3.5 text-accent shrink-0" />{' '}
                      {(battle.youtubeViews ?? 0).toLocaleString()}
                    </span>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span
                        role={battle.eventId ? 'link' : undefined}
                        tabIndex={battle.eventId ? 0 : undefined}
                        onClick={(e) => {
                          if (!battle.eventId) return
                          e.preventDefault()
                          e.stopPropagation()
                          navigate({
                            to: '/events/$eventId',
                            params: { eventId: battle.eventId },
                          })
                        }}
                        onKeyDown={(e) => {
                          if (!battle.eventId || e.key !== 'Enter') return
                          e.preventDefault()
                          e.stopPropagation()
                          navigate({
                            to: '/events/$eventId',
                            params: { eventId: battle.eventId },
                          })
                        }}
                        className={`inline-flex items-center gap-1 bg-black/30 border border-white/10 px-2.5 py-1 rounded-none mb-2 ${battle.eventId ? 'cursor-pointer' : ''}`}
                      >
                        <span className="font-mono text-[9px] text-[#888] font-bold uppercase truncate max-w-[180px]">
                          {battle.leagueName ?? 'League'} • {battle.eventName ?? 'Event'}
                        </span>
                      </span>

                      <h3 className="font-serif italic font-bold text-base text-white group-hover:text-accent transition-all line-clamp-1">
                        {battle.name}
                      </h3>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-sans">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1 shrink-0">
                          {[0, 1].map((i) => {
                            const src = emceeImages[i]
                            return src ? (
                              <img
                                key={i}
                                src={src}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-6 h-6 rounded-none border border-white/10 object-cover"
                              />
                            ) : (
                              <span
                                key={i}
                                className="w-6 h-6 rounded-none border border-white/10 bg-white/5 flex items-center justify-center"
                              >
                                <User className="w-3 h-3 text-white/30" />
                              </span>
                            )
                          })}
                        </div>
                        <p className="text-gray-400 font-bold uppercase tracking-wide text-[9px] truncate max-w-[130px]">
                          {emceeNames.length >= 2 ? (
                            <>
                              {emceeNames[0]}{' '}
                              <span className="text-accent font-semibold lowercase">
                                vs
                              </span>{' '}
                              {emceeNames[1]}
                            </>
                          ) : emceeNames.length === 1 ? (
                            emceeNames[0]
                          ) : (
                            '—'
                          )}
                        </p>
                      </div>

                      <div className="font-mono text-[9px] text-gray-500 flex items-center gap-1 uppercase">
                        <Calendar className="w-3.5 h-3.5" />{' '}
                        {formatBattleDate(battle.updatedAt)}
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[10px] uppercase tracking-widest">
              <span className="text-white/40">
                {totalHits.toLocaleString()} battle{totalHits === 1 ? '' : 's'}
              </span>
              <div className="flex items-center gap-2">
                {page <= 1 ? (
                  <span className="px-3 py-1.5 bg-white/5 border border-white/10 opacity-40 text-white cursor-not-allowed">
                    Previous
                  </span>
                ) : (
                  <Link
                    to="/battles"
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
                    to="/battles"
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
