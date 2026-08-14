/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ChevronRight, Instagram, Search, Twitter, User, Youtube } from 'lucide-react'
import { EMCEES_PAGE_SIZE, useEmceesSearch } from '#/hooks/use-emcees'
import { MeilisearchError } from '#/services/meilisearch/client'
import { emceeDisplayName, emceePath } from '#/services/meilisearch/omnisearch'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import type { EmceesSortOption } from '#/services/meilisearch/emcees'

const emceesRoute = getRouteApi('/_app/emcees/')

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
    <div className="shell py-8">
      <header className="border-b border-line-strong pb-6">
        <p className="label text-fg-subtle">Directory</p>
        <h1 className="mt-2 font-display text-display-s text-fg">Emcees</h1>
        <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
          Every emcee in the archive. Open a profile for their battles,
          transcripts, and rhyme breakdowns.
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
            id="emcee-search-field"
            type="text"
            aria-label="Filter emcees by name"
            placeholder="Filter by name or alias…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full border border-line bg-surface py-2 pl-9 pr-3 text-sm text-fg outline-none transition-colors focus:border-line-strong"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label
            htmlFor="emcee-sort-select"
            className="label whitespace-nowrap text-fg-subtle"
          >
            Sort
          </label>
          <select
            id="emcee-sort-select"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as EmceesSortOption)}
            className="cursor-pointer border border-line bg-surface px-2 py-2 text-xs text-fg outline-none transition-colors focus:border-line-strong"
          >
            <option value="alias_asc">A → Z</option>
            <option value="alias_desc">Z → A</option>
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
          <ErrorState title="Could not load emcees" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingRows rows={10} height="h-16" />
        ) : emcees.length === 0 ? (
          <EmptyState
            title={q ? `No emcees match “${q}”` : 'No emcees yet'}
            hint={
              q
                ? 'Check the spelling, or try an alias instead of a full name.'
                : 'Emcees appear here once they are added to the archive.'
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
              {emcees.map((emcee) => {
                const socials = emcee.socials
                const socialEntries = [
                  { key: 'twitter', href: socials?.twitter, Icon: Twitter, title: 'Twitter / X' },
                  { key: 'instagram', href: socials?.instagram, Icon: Instagram, title: 'Instagram' },
                  { key: 'youtube', href: socials?.youtube, Icon: Youtube, title: 'YouTube' },
                ].filter((entry) => !!entry.href?.trim())

                return (
                  <li key={emcee._id} className="relative">
                    <Link
                      to={emceePath(emcee)}
                      className="group flex items-center gap-3 py-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface sm:gap-4"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden bg-bg-inset sm:h-14 sm:w-14">
                        {emcee.imageSource ? (
                          <img
                            src={emcee.imageSource}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center">
                            <User className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h2 className="truncate font-display text-lg text-fg transition-colors group-hover:text-accent sm:text-xl">
                          <Highlight text={emceeDisplayName(emcee)} query={q} />
                        </h2>
                        {emcee.shortDescription ? (
                          <p className="mt-0.5 line-clamp-1 text-xs leading-normal text-fg-muted">
                            <Highlight text={emcee.shortDescription} query={q} />
                          </p>
                        ) : null}
                      </div>

                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-fg-subtle transition-colors group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </Link>

                    {socialEntries.length > 0 ? (
                      <div className="pointer-events-none absolute inset-y-0 right-10 hidden items-center gap-1.5 sm:flex">
                        {socialEntries.map(({ key, href, Icon, title }) => (
                          <a
                            key={key}
                            href={href!}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={title}
                            aria-label={`${emceeDisplayName(emcee)} on ${title}`}
                            className="pointer-events-auto flex h-7 w-7 items-center justify-center border border-line text-fg-subtle transition-colors hover:border-accent-line hover:text-accent"
                          >
                            <Icon className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>

            <div className="pt-5">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={totalHits}
                unit={['emcee', 'emcees']}
                renderLink={(targetPage, children) => (
                  <Link to="/emcees" search={{ ...searchParams, page: targetPage }}>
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
