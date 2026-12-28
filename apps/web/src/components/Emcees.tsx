/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Eye, Instagram, Search, Twitter, User, Youtube } from 'lucide-react'
import { formatViewCount } from '@battlerapph/utils'
import { EMCEES_PAGE_SIZE, useEmceesSearch } from '#/hooks/use-emcees'
import {
  DataError,
  emceeDisplayName,
  emceePath,
  type EmceesSortOption,
  formatEmceeLocation,
} from '@battlerapph/data'
import { SocialLink } from '#/components/social/SocialLink'
import EmceeLetterLinks from '#/components/EmceeLetterLinks'
import { emceeLetterLabel, emceeLetterName, emceeRecordText } from '#/lib/emcee-letters'
import { EMCEES_SEARCH_DEFAULTS, emceesOrder } from '#/lib/list-search-params'
import LeagueFilter from '#/components/ui/LeagueFilter'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { Img } from '#/components/ui/Img'

const emceesRoute = getRouteApi('/_app/emcees/')

const PHONE_ROW_SIZE = 2

const SORTS: { value: EmceesSortOption; label: string }[] = [
  { value: 'views_desc', label: 'Most viewed' },
  { value: 'alias_asc', label: 'A → Z' },
  { value: 'alias_desc', label: 'Z → A' },
]

export default function Emcees() {
  const { q, page, sort: sortBy, letter, league } = emceesRoute.useSearch()
  const { leagueId } = emceesRoute.useLoaderData()
  const navigate = emceesRoute.useNavigate()
  const [searchInput, setSearchInput] = useState(q)

  const { data, isLoading, isFetching, isError, error } = useEmceesSearch({
    query: q,
    sortBy: emceesOrder({ sort: sortBy, letter }),
    page,
    letter,
    leagueId,
  })

  const emcees = data?.hits ?? []
  const leadPictureId = emcees.find((emcee) => emcee.imageSource)?._id
  const totalHits = data?.totalHits ?? 0
  const totalPages = Math.max(1, Math.ceil(totalHits / EMCEES_PAGE_SIZE))

  const errorMessage =
    error instanceof DataError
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
          search: (prev) => ({ ...prev, q: trimmed, page: 1, letter: '' }),
          replace: true,
        })
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, q, navigate])

  const searchParams = { q, sort: sortBy, letter, league }

  return (
    <div className="shell pb-14 pt-8 sm:pt-12">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">
            Emcees{letter ? `: ${emceeLetterLabel(letter)}` : ''}
          </h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            {letter
              ? `Every emcee whose name starts with ${emceeLetterName(letter)}.`
              : 'Every emcee in the archive.'}{' '}
            Open a profile for their battles, transcripts, and rhyme breakdowns.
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

      <div className="sticky top-14 z-30 -mx-4 flex flex-col gap-2 border-b border-line bg-bg px-4 py-3 sm:-mx-6 sm:px-6 md:flex-row md:items-center lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 flex-1 gap-2 md:max-w-xl">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
              aria-hidden="true"
            />
            <input
              id="emcee-search-field"
              type="text"
              aria-label="Filter emcees by name"
              placeholder="Filter by name or alias…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-11 w-full border border-line-strong bg-surface pl-10 pr-3 text-base text-fg outline-none transition-colors focus:border-fg"
            />
          </div>
          <LeagueFilter
            id="emcee-league-filter"
            value={league}
            onChange={(next) =>
              navigate({
                search: (prev) => ({ ...prev, league: next, letter: '', page: 1 }),
                replace: true,
                resetScroll: false,
              })
            }
            className="w-32 shrink-0 sm:w-44"
          />
        </div>

        <nav
          aria-label="Sort emcees"
          className="grid shrink-0 grid-cols-[1fr_auto_auto] border border-line-strong bg-surface md:ml-auto"
        >
          {SORTS.map(({ value, label }) => {
            const isCurrent = !letter && sortBy === value
            return (
              <Link
                key={value}
                to="/emcees"
                search={{ ...EMCEES_SEARCH_DEFAULTS, q, league, sort: value }}
                replace
                resetScroll={false}
                activeOptions={{ exact: true }}
                aria-current={isCurrent ? 'true' : undefined}
                className={`flex h-11 items-center justify-center whitespace-nowrap px-(--space-md) font-display text-base font-semibold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ${
                  isCurrent ? 'bg-fg text-fg-inverse' : 'text-fg-muted hover:text-fg'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      </div>

      {q ? null : <EmceeLetterLinks currentLetter={letter} isWholeList={!letter && !league} />}

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load emcees" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingGrid items={12} />
        ) : emcees.length === 0 ? (
          <EmptyState
            title={q ? `No emcees match “${q}”` : league ? 'No emcees from this league' : 'No emcees yet'}
            hint={
              q
                ? 'Check the spelling, or try an alias instead of a full name.'
                : league
                  ? 'Pick another league, or clear the filter to see every emcee.'
                  : 'Emcees appear here once they are added to the archive.'
            }
            action={
              q || league ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('')
                    navigate({ search: (prev) => ({ ...prev, q: '', league: '', page: 1 }), replace: true })
                  }}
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
              className={`grid grid-cols-2 gap-(--space-sm) transition-opacity duration-[--dur-fast] sm:grid-cols-3 sm:gap-(--space-md) lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {emcees.map((emcee, i) => {
                const socials = emcee.socials
                const socialEntries = [
                  { key: 'twitter', href: socials?.twitter, Icon: Twitter, title: 'Twitter / X' },
                  { key: 'instagram', href: socials?.instagram, Icon: Instagram, title: 'Instagram' },
                  { key: 'youtube', href: socials?.youtube, Icon: Youtube, title: 'YouTube' },
                ].filter((entry) => !!entry.href?.trim())

                const imageSource = emcee.cardImage ?? emcee.imageSource
                const record = emceeRecordText(emcee.wins ?? 0, emcee.losses ?? 0)
                const battleCount = emcee.battleCount ?? 0
                const hometown = formatEmceeLocation(emcee.hometown)

                return (
                  <li key={emcee._id} className="tile">
                    <div className="tile-art aspect-square">
                      {imageSource ? (
                        <Img
                          src={imageSource}
                          alt={emcee.alias}
                          width={400}
                          height={400}
                          priority={emcee._id === leadPictureId}
                          eager={i < PHONE_ROW_SIZE}
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <User className="h-8 w-8 text-fg-subtle" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col gap-(--space-xs) p-(--space-sm) sm:p-(--space-md)">
                      <h2 className="font-display text-xl uppercase leading-none text-fg sm:text-2xl">
                        <Link to={emceePath(emcee)} className="stretched">
                          <Highlight text={emceeDisplayName(emcee)} query={q} />
                        </Link>
                      </h2>

                      {record ? (
                        <p className="flex flex-col text-sm leading-snug">
                          <span className="font-medium tabular-nums text-fg">{record}</span>{' '}
                          <span className="text-fg-muted">FlipTop 1v1</span>
                        </p>
                      ) : (
                        <p className="text-sm leading-snug text-fg-muted">No FlipTop 1v1 results</p>
                      )}

                      <p className="text-sm leading-snug tabular-nums text-fg-muted">
                        {battleCount.toLocaleString('en-US')} {battleCount === 1 ? 'battle' : 'battles'}
                      </p>

                      {hometown ? (
                        <p className="text-sm leading-snug text-fg-muted">{hometown}</p>
                      ) : null}

                      <p
                        className="flex items-center gap-(--space-2xs) text-sm text-fg-muted"
                        title={`${(emcee.totalViews ?? 0).toLocaleString('en-US')} views on YouTube`}
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
                        <span className="tabular-nums">{formatViewCount(emcee.totalViews)}</span>
                      </p>

                      {socialEntries.length > 0 ? (
                        <div className="over-stretched mt-auto flex items-center gap-(--space-3xs) pt-(--space-xs)">
                          {socialEntries.map(({ key, href, Icon, title }) => (
                            <SocialLink
                              key={key}
                              href={href!}
                              owner={emceeDisplayName(emcee)}
                              rel="nofollow noopener noreferrer"
                              title={title}
                              aria-label={`${emceeDisplayName(emcee)} on ${title}`}
                              className="flex h-9 w-9 items-center justify-center border border-line text-fg-subtle transition-colors hover:border-fg hover:text-fg"
                            >
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </SocialLink>
                          ))}
                        </div>
                      ) : null}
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
                unit={['emcee', 'emcees']}
                renderLink={(targetPage, children) => (
                  <Link to="/emcees" search={{ ...searchParams, page: targetPage }} activeOptions={{ exact: true }}>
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
