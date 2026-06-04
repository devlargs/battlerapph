/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ArrowUpDown, Loader2, MapPin, Search, Twitter, Instagram, Youtube, User } from 'lucide-react'
import { EMCEES_PAGE_SIZE, useEmceesSearch } from '#/hooks/use-emcees'
import { MeilisearchError } from '#/services/meilisearch/client'
import {
  emceeDisplayName,
  emceePath,
} from '#/services/meilisearch/omnisearch'
import type { EmceesSortOption } from '#/services/meilisearch/emcees'

const emceesRoute = getRouteApi('/_app/emcees/')

/** Placeholder card fields until API stats are wired up */
const STATIC_CARD = {
  location: 'Philippines',
  debutYear: 2016,
  primaryStyle: 'Real Talk & Punchlines',
  stats: { battles: 42, wins: 34, losses: 8, views: 12_500_000 },
} as const

function formatCardViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`
  return `${(views / 1_000).toFixed(0)}K`
}

export default function Emcees() {
  const { q, page, sort: sortBy } = emceesRoute.useSearch()
  const navigate = emceesRoute.useNavigate()
  const [searchInput, setSearchInput] = useState(q)

  const { data, isLoading, isFetching, isError, error } = useEmceesSearch({
    query: q,
    sortBy,
    page,
  })

  const emcees = data?.hits ?? []
  const totalHits = data?.totalHits ?? 0
  const totalPages = Math.max(1, Math.ceil(totalHits / EMCEES_PAGE_SIZE))

  const errorMessage =
    error instanceof MeilisearchError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load emcees'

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

  const updateSearch = (next: { page?: number; sort?: EmceesSortOption }) => {
    navigate({
      search: (prev) => ({
        q: prev.q,
        page: next.page ?? prev.page,
        sort: next.sort ?? prev.sort,
      }),
      replace: true,
    })
  }

  const handleSortChange = (value: EmceesSortOption) => {
    updateSearch({ page: 1, sort: value })
  }

  const searchParams = { q, sort: sortBy }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Emcees Directory
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Browse profiles, study head-to-head records, analyze lyric style guidelines, and track the career trajectories of top battle rap contenders.
        </p>
      </div>

      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex flex-col md:flex-row gap-4 items-center justify-between shadow-2xl">
        <div className="relative w-full md:max-w-xs shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            id="emcee-search-field"
            type="text"
            placeholder="SEARCH BY NAME, ALIAS..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-none pl-9 pr-4 py-2.5 text-[10px] uppercase tracking-wider text-white placeholder-white/20 focus:outline-none focus:border-accent/40 transition-all font-sans"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-center md:justify-end">
          <span className="font-sans text-[10px] uppercase tracking-wider text-white/40 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort by:
          </span>
          <select
            id="emcee-sort-select"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as EmceesSortOption)}
            className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[150px] font-sans"
          >
            <option value="alias_asc">Alphabetical (A-Z)</option>
            <option value="alias_desc">Alphabetical (Z-A)</option>
          </select>
        </div>
      </div>

      {isError ? (
        <div className="py-16 text-center text-red-400/90 font-mono text-[10px] uppercase tracking-widest px-4">
          {errorMessage}
        </div>
      ) : isLoading && !data ? (
        <div className="flex items-center justify-center gap-2 py-20 text-gray-500 font-sans text-xs uppercase tracking-widest">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          Loading emcees…
        </div>
      ) : emcees.length === 0 ? (
        <div className="col-span-full py-16 text-center text-white/40 font-mono text-[10px] uppercase tracking-widest">
          No emcees found matching your search. Try adjusting filters!
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity ${isFetching ? 'opacity-70' : ''}`}
          >
            {emcees.map((emcee) => (
              <Link
                key={emcee._id}
                to={emceePath(emcee)}
                className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-accent/35 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square overflow-hidden bg-black">
                    {emcee.imageSource ? (
                      <img
                        src={emcee.imageSource}
                        alt={emceeDisplayName(emcee)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/5">
                        <User className="w-12 h-12 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />

                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                      <div>
                        <h3 className="font-serif italic font-bold text-base sm:text-lg text-white tracking-tight leading-tight">
                          {emceeDisplayName(emcee)}
                        </h3>
                        <p className="font-sans text-[10px] text-gray-300 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-accent shrink-0" />
                          {STATIC_CARD.location}
                        </p>
                      </div>
                      <span className="font-mono text-[9px] bg-accent/10 text-accent px-2 py-0.5 rounded-none border border-accent/25 font-bold uppercase tracking-wider">
                        {STATIC_CARD.debutYear} Debut
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <p className="font-sans text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                      {emcee.shortDescription ?? 'Battle emcee in the Philippine scene.'}
                    </p>

                    {(() => {
                      const socials = emcee.socials
                      const socialEntries = [
                        {
                          key: 'twitter',
                          href: socials?.twitter,
                          Icon: Twitter,
                          title: 'Twitter / X',
                        },
                        {
                          key: 'instagram',
                          href: socials?.instagram,
                          Icon: Instagram,
                          title: 'Instagram',
                        },
                        {
                          key: 'youtube',
                          href: socials?.youtube,
                          Icon: Youtube,
                          title: 'YouTube',
                        },
                      ].filter((entry) => !!entry.href?.trim())

                      if (socialEntries.length === 0) return null

                      return (
                        <div
                          className="flex items-center gap-1.5 pt-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {socialEntries.map(({ key, href, Icon, title }) => (
                            <a
                              key={key}
                              href={href!}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={title}
                              className="p-1.5 bg-white/5 border border-white/10 text-gray-400 hover:text-accent hover:border-accent/30 transition-colors"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Icon className="w-3 h-3" />
                            </a>
                          ))}
                        </div>
                      )
                    })()}

                    <div className="grid grid-cols-3 gap-2 bg-black/30 p-2.5 rounded-none border border-white/5 text-center">
                      <div>
                        <p className="font-mono text-[8px] text-white/40 uppercase leading-none">Battles</p>
                        <p className="font-sans font-bold text-xs text-white mt-1">
                          {STATIC_CARD.stats.battles}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] text-white/40 uppercase leading-none font-semibold">
                          W/L Record
                        </p>
                        <p className="font-mono font-bold text-[10px] text-accent mt-1">
                          {STATIC_CARD.stats.wins}-{STATIC_CARD.stats.losses}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] text-white/40 uppercase leading-none">Views</p>
                        <p className="font-sans font-bold text-xs text-white mt-1">
                          {formatCardViews(STATIC_CARD.stats.views)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-black/40 border-t border-white/10 flex justify-between items-center text-xs">
                  <span className="font-mono text-[9px] text-[#8e8e9a] uppercase">
                    Style:{' '}
                    <span className="text-white font-sans font-semibold italic">
                      {STATIC_CARD.primaryStyle}
                    </span>
                  </span>
                  <span className="text-accent group-hover:underline font-bold uppercase text-[9px] tracking-widest flex items-center gap-1">
                    View Profile &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[10px] uppercase tracking-widest">
              <span className="text-white/40">
                {totalHits.toLocaleString()} emcee{totalHits === 1 ? '' : 's'}
              </span>
              <div className="flex items-center gap-2">
                {page <= 1 ? (
                  <span className="px-3 py-1.5 bg-white/5 border border-white/10 opacity-40 text-white cursor-not-allowed">
                    Previous
                  </span>
                ) : (
                  <Link
                    to="/emcees"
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
                    to="/emcees"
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
