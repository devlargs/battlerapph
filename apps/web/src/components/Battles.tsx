/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Calendar, Eye, ImageIcon, Search, User } from 'lucide-react'
import { BATTLES_PAGE_SIZE, useBattlesSearch } from '#/hooks/use-battles'
import { battlePath, type BattlesSortOption, DataError } from '@battlerapph/data'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { battleTypeLabel, formatIsoDate, youtubeThumbnailUrl } from '@battlerapph/utils'

const battlesRoute = getRouteApi('/_app/battles/')

function EmceeFaces({ images, names }: { images: (string | null)[]; names: string[] }) {
  const slots = names.slice(0, 2)
  if (slots.length === 0) return null

  return (
    <span className="flex shrink-0 -space-x-2">
      {slots.map((name, i) => {
        const src = images[i]
        return (
          <span
            key={`${name}-${i}`}
            className="flex h-8 w-8 items-center justify-center overflow-hidden border border-line-strong bg-surface-2 ring-2 ring-surface"
          >
            {src ? (
              <img
                src={src}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-3.5 w-3.5 text-fg-subtle" aria-hidden="true" />
            )}
          </span>
        )
      })}
    </span>
  )
}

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
    error instanceof DataError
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
    <div className="shell pb-14 pt-8 sm:pt-12">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">Battles</h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            Every battle with a published transcript. Open one to read the bars
            in sync with the video.
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2 sm:flex-col sm:items-end sm:gap-1">
          <span className="score text-5xl text-fg">
            {isLoading && !data ? '-' : totalHits.toLocaleString()}
          </span>
          <span className="label text-fg-subtle">
            {totalHits === 1 ? 'result' : 'results'}
          </span>
        </p>
      </header>

      <div className="sticky top-14 z-30 -mx-4 flex flex-col gap-2 border-b border-line bg-bg px-4 py-3 sm:-mx-6 sm:flex-row sm:items-center sm:px-6 lg:-mx-8 lg:px-8">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            id="battle-search-input"
            type="text"
            aria-label="Filter battles"
            placeholder="Filter by matchup, league or a line…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-11 w-full border border-line-strong bg-surface pl-10 pr-3 text-base text-fg outline-none transition-colors focus:border-fg"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:ml-auto">
          <label
            htmlFor="battle-sort-select"
            className="label whitespace-nowrap text-fg-subtle"
          >
            Sort
          </label>
          <select
            id="battle-sort-select"
            value={sortBy}
            onChange={(e) =>
              updateSearch({ page: 1, sort: e.target.value as BattlesSortOption })
            }
            className="h-11 min-w-0 flex-1 cursor-pointer border border-line-strong bg-surface px-3 text-sm text-fg outline-none transition-colors focus:border-fg sm:flex-none"
          >
            <option value="highest_viewed">Most viewed</option>
            <option value="recent">Most recent</option>
          </select>
        </div>
      </div>

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load battles" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingGrid items={9} />
        ) : battles.length === 0 ? (
          <EmptyState
            title={q ? `No battles match “${q}”` : 'No battles yet'}
            hint={
              q
                ? 'Try an emcee alias, or the league name on its own.'
                : 'Battles appear here once their transcripts are published.'
            }
            action={
              q ? (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
                >
                  Clear filter
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul
              className={`grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-px border border-line bg-line transition-opacity duration-[--dur-fast] ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {battles.map((battle) => {
                const thumbnail = youtubeThumbnailUrl(battle.youtubeId)
                const emceeNames = battle.emceeAliases ?? []
                const emceeImages = battle.emceeImageSources ?? []
                const emceeIds = battle.emceeIds ?? []

                return (
                  <li key={battle._id} className="tile border-0">
                    <div className="tile-art aspect-video">
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
                        </span>
                      )}

                      <span className="strap absolute left-0 top-0 z-[2]">
                        {battleTypeLabel(battle.type)}
                      </span>

                      <span className="tnum absolute bottom-0 right-0 z-[2] flex items-center gap-1.5 bg-bg-inset px-2 py-1 text-xs text-fg">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {(battle.youtubeViews ?? 0).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <h2 className="font-display text-2xl uppercase leading-[0.95] text-fg">
                        <Link to={battlePath(battle)} className="stretched">
                          <Highlight text={battle.name} query={q} />
                        </Link>
                      </h2>

                      <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
                        {battle.leagueName ? (
                          <Link
                            to="/battles"
                            search={{ q: battle.leagueName, page: 1, sort: sortBy, league: '', event: '' }}
                            className="over-stretched wiki font-semibold text-fg"
                          >
                            {battle.leagueName}
                          </Link>
                        ) : null}
                        {battle.eventId ? (
                          <>
                            {battle.leagueName ? <span aria-hidden="true">·</span> : null}
                            <Link
                              to="/events/$eventId"
                              params={{ eventId: battle.eventId }}
                              className="over-stretched wiki min-w-0 truncate"
                            >
                              {battle.eventName ?? 'Event'}
                            </Link>
                          </>
                        ) : battle.eventName ? (
                          <span className="min-w-0 truncate">· {battle.eventName}</span>
                        ) : null}
                      </p>

                      <div className="mt-auto flex items-center gap-3 border-t border-line pt-3">
                        <EmceeFaces images={emceeImages} names={emceeNames} />

                        <p className="min-w-0 flex-1 truncate text-sm font-medium text-fg-muted">
                          {emceeNames.length === 0
                            ? '-'
                            : emceeNames.slice(0, 2).map((name, i) => {
                                const id = emceeIds[i]
                                return (
                                  <span key={`${name}-${i}`}>
                                    {i > 0 ? <span className="text-fg-subtle"> vs </span> : null}
                                    {id ? (
                                      <Link
                                        to="/emcees/$emceeId"
                                        params={{ emceeId: id }}
                                        className="over-stretched wiki"
                                      >
                                        <Highlight text={name} query={q} />
                                      </Link>
                                    ) : (
                                      <Highlight text={name} query={q} />
                                    )}
                                  </span>
                                )
                              })}
                        </p>

                        <span className="tnum hidden shrink-0 items-center gap-1.5 text-xs text-fg-subtle sm:flex">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatIsoDate(battle.updatedAt)}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="pt-6">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={totalHits}
                unit={['battle', 'battles']}
                renderLink={(targetPage, children) => (
                  <Link to="/battles" search={{ ...searchParams, page: targetPage }}>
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
