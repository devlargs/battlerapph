/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Calendar, Eye, ImageIcon, Search } from 'lucide-react'
import { BATTLES_PAGE_SIZE, useBattlesSearch } from '#/hooks/use-battles'
import {
  battleFormatLabel,
  battleYoutubeThumbnail,
  formatBattleDate,
  type BattlesSortOption,
} from '#/services/meilisearch/battles'
import { MeilisearchError } from '#/services/meilisearch/client'
import { battlePath } from '#/services/meilisearch/omnisearch'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'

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
    <div className="shell py-8">
      <header className="border-b border-line-strong pb-6">
        <p className="label text-fg-subtle">Directory</p>
        <h1 className="mt-2 font-display text-display-s text-fg">Battles</h1>
        <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
          Every battle with a published transcript. Open one to read the bars
          in sync with the video.
        </p>
      </header>

      {/* Toolbar */}
      <div className="sticky top-16 z-30 -mx-4 mb-px flex flex-col gap-3 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:flex-row sm:items-center sm:px-6 lg:-mx-8 lg:px-8">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            id="battle-search-input"
            type="text"
            aria-label="Filter battles"
            placeholder="Filter by matchup or league…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full border border-line bg-surface py-2 pl-9 pr-3 text-sm text-fg outline-none transition-colors focus:border-line-strong"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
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
            className="cursor-pointer border border-line bg-surface px-2 py-2 text-xs text-fg outline-none transition-colors focus:border-line-strong"
          >
            <option value="highest_viewed">Most viewed</option>
            <option value="recent">Most recent</option>
          </select>
        </div>

        <span className="tnum shrink-0 text-2xs uppercase tracking-label text-fg-subtle">
          {isLoading && !data
            ? '—'
            : `${totalHits.toLocaleString()} result${totalHits === 1 ? '' : 's'}`}
        </span>
      </div>

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load battles" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingRows rows={10} height="h-20" />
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
                  className="whitespace-nowrap border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
                >
                  Clear filter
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
              {battles.map((battle) => {
                const thumbnail = battleYoutubeThumbnail(battle.youtubeId)
                const emceeNames = battle.emceeAliases ?? []

                return (
                  <li
                    key={battle._id}
                    className="group relative flex items-center gap-3 py-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface sm:gap-4"
                  >
                    <div className="relative aspect-video w-24 shrink-0 overflow-hidden bg-bg-inset sm:w-36">
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                        </span>
                      )}
                      <span className="absolute left-0 top-0 bg-accent px-1.5 py-0.5 text-2xs font-black uppercase tracking-label text-accent-fg">
                        {battleFormatLabel(battle.type)}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Sits above the stretched link so it stays clickable */}
                      {battle.eventId ? (
                        <button
                          type="button"
                          onClick={() =>
                            navigate({
                              to: '/events/$eventId',
                              params: { eventId: battle.eventId as string },
                            })
                          }
                          className="label relative z-10 max-w-full truncate text-left text-fg-subtle transition-colors hover:text-accent"
                        >
                          {battle.leagueName ?? 'League'} · {battle.eventName ?? 'Event'}
                        </button>
                      ) : (
                        <span className="label block max-w-full truncate text-fg-subtle">
                          {battle.leagueName ?? 'League'} · {battle.eventName ?? 'Event'}
                        </span>
                      )}

                      <h2 className="mt-1 truncate font-display text-lg text-fg transition-colors group-hover:text-accent sm:text-xl">
                        <Link
                          to={battlePath(battle)}
                          className="after:absolute after:inset-0 after:content-['']"
                        >
                          <Highlight text={battle.name} query={q} />
                        </Link>
                      </h2>

                      <p className="mt-1 truncate text-xs text-fg-muted">
                        {emceeNames.length >= 2 ? (
                          <>
                            <Highlight text={emceeNames[0]} query={q} />
                            <span className="text-accent"> vs </span>
                            <Highlight text={emceeNames[1]} query={q} />
                          </>
                        ) : emceeNames.length === 1 ? (
                          <Highlight text={emceeNames[0]} query={q} />
                        ) : (
                          '—'
                        )}
                      </p>
                    </div>

                    <div className="hidden shrink-0 flex-col items-end gap-1.5 text-fg-subtle sm:flex">
                      <span className="tnum flex items-center gap-1.5 text-2xs uppercase tracking-label">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {(battle.youtubeViews ?? 0).toLocaleString()}
                      </span>
                      <span className="tnum flex items-center gap-1.5 text-2xs uppercase tracking-label">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatBattleDate(battle.updatedAt)}
                      </span>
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
