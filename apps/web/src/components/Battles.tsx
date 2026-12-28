/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRouteApi, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Eye, ImageIcon, Search, User } from 'lucide-react'
import { BATTLES_PAGE_SIZE, useBattlesSearch } from '#/hooks/use-battles'
import {
  battlePath,
  type BattleHit,
  type BattlesSortOption,
  DataError,
} from '@battlerapph/data'
import BattleYearLinks from '#/components/BattleYearLinks'
import { BATTLES_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import Highlight from '#/components/ui/Highlight'
import Pagination from '#/components/ui/Pagination'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { battleTypeLabel, youtubeCardThumbnailUrl } from '@battlerapph/utils'
import LeagueFilter from '#/components/ui/LeagueFilter'
import LeagueLink from '#/components/ui/LeagueLink'
import { Img } from '#/components/ui/Img'

const battlesRoute = getRouteApi('/_app/battles/')

const SORTS: Array<{ value: BattlesSortOption; label: string }> = [
  { value: 'highest_viewed', label: 'Most viewed' },
  { value: 'recent', label: 'Most recent' },
]

const QUIET_LINK = 'over-stretched decoration-accent decoration-2 underline-offset-[0.25em] transition-colors hover:text-fg hover:underline'

type RowContext = {
  query: string
  leadPictureId: string | undefined
}

function Thumb({ battle, ctx, className = '' }: { battle: BattleHit; ctx: RowContext; className?: string }) {
  const thumbnail = youtubeCardThumbnailUrl(battle.youtubeId)
  return (
    <div className={`tile-art aspect-video ${className}`}>
      {thumbnail ? (
        <Img src={thumbnail} alt={`${battle.name} thumbnail`} width={320} height={180} priority={battle._id === ctx.leadPictureId} />
      ) : (
        <span className="flex h-full w-full items-center justify-center">
          <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
        </span>
      )}
    </div>
  )
}

function Corners({ battle, query, size = 'sm' }: { battle: BattleHit; query: string; size?: 'sm' | 'lg' }) {
  const names = battle.emceeAliases ?? []
  const images = battle.emceeImageSources ?? []
  const faces = battle.emceeFaceImages ?? []
  const ids = battle.emceeIds ?? []
  const slugs = battle.emceeSlugs ?? []
  if (names.length === 0) return null

  const face = size === 'lg' ? 'h-10 w-10' : 'h-7 w-7'
  const text = size === 'lg' ? 'text-base' : 'text-sm'

  return (
    <ul className="flex min-w-0 flex-wrap items-center gap-x-(--space-md) gap-y-(--space-xs)">
      {names.map((name, i) => {
        const src = faces[i] ?? images[i]
        const handle = slugs[i] ?? ids[i]
        const label = <Highlight text={name} query={query} />
        return (
          <li key={`${name}-${i}`} className="flex min-w-0 items-center gap-(--space-xs)">
            <span className={`relative flex ${face} shrink-0 items-center justify-center overflow-hidden bg-surface-2`}>
              {src ? (
                <Img src={src} alt={name} width={40} height={40} className="h-full w-full object-cover" />
              ) : (
                <User className="h-3.5 w-3.5 text-fg-subtle" aria-hidden="true" />
              )}
            </span>
            {handle ? (
              <Link
                to="/emcees/$emceeId"
                params={{ emceeId: handle }}
                className={`${QUIET_LINK} truncate font-medium text-fg ${text}`}
              >
                {label}
              </Link>
            ) : (
              <span className={`truncate font-medium text-fg ${text}`}>{label}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Provenance({ battle }: { battle: BattleHit }) {
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-x-(--space-xs) gap-y-3 text-sm text-fg-muted">
      <span className="tag bg-surface-2 text-fg">{battleTypeLabel(battle.type)}</span>
      {battle.leagueName ? (
        <LeagueLink
          id={battle.leagueId}
          slug={battle.leagueSlug}
          name={battle.leagueName}
          className={QUIET_LINK}
          plainClassName=""
        />
      ) : null}
      {battle.eventId ? (
        <>
          <span aria-hidden="true" className="text-fg-subtle">/</span>
          <Link
            to="/events/$eventId"
            params={{ eventId: battle.eventSlug ?? battle.eventId }}
            className={`${QUIET_LINK} min-w-0 truncate`}
          >
            {battle.eventName ?? 'Event'}
          </Link>
        </>
      ) : battle.eventName ? (
        <span className="min-w-0 truncate">/ {battle.eventName}</span>
      ) : null}
    </p>
  )
}

function NoVideoYet() {
  return <span className="whitespace-nowrap text-sm text-fg-subtle">No video yet</span>
}

function Views({ battle }: { battle: BattleHit }) {
  if (!battle.youtubeId) return <NoVideoYet />
  return (
    <span className="flex items-center gap-(--space-2xs) text-fg">
      <Eye className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
      <span className="score text-xl">{(battle.youtubeViews ?? 0).toLocaleString()}</span>
    </span>
  )
}

function Marker({ rank }: { rank: number }) {
  return (
    <span
      className={`score ${rank <= 3 ? 'text-5xl text-fg' : 'text-4xl text-fg-subtle'}`}
      aria-label={`Number ${rank}`}
    >
      {rank}
    </span>
  )
}

function RankedThumb({ battle, rank, ctx, lead = false }: { battle: BattleHit; rank: number; ctx: RowContext; lead?: boolean }) {
  return (
    <div className="relative">
      <Thumb battle={battle} ctx={ctx} />
      <span
        className={`score absolute bottom-0 left-0 z-[2] ${
          lead
            ? 'bg-accent px-(--space-md) pb-(--space-2xs) pt-(--space-xs) text-5xl text-accent-fg sm:text-6xl'
            : 'bg-fg px-(--space-sm) pb-(--space-3xs) pt-(--space-2xs) text-3xl text-fg-inverse'
        }`}
        aria-label={`Number ${rank}`}
      >
        {rank}
      </span>
    </div>
  )
}

function ViewCount({ battle, lead = false }: { battle: BattleHit; lead?: boolean }) {
  if (!battle.youtubeId) return <NoVideoYet />
  return (
    <p className="flex items-baseline gap-(--space-xs) text-fg">
      <span className={`score ${lead ? 'text-3xl' : 'text-xl'}`}>{(battle.youtubeViews ?? 0).toLocaleString()}</span>
      <span className="label text-fg-subtle">views</span>
    </p>
  )
}

function Headliner({ battle, rank, ctx }: { battle: BattleHit; rank: number; ctx: RowContext }) {
  return (
    <article className="relative grid gap-(--space-lg) lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-(--space-2xl)">
      <RankedThumb battle={battle} rank={rank} ctx={ctx} lead />
      <div className="flex min-w-0 flex-col gap-(--space-md)">
        <Provenance battle={battle} />
        <h2 className="font-display text-display-s uppercase leading-[0.92] text-fg [overflow-wrap:anywhere]">
          <Link to={battlePath(battle)} className="stretched">
            <Highlight text={battle.name} query={ctx.query} />
          </Link>
        </h2>
        <Corners battle={battle} query={ctx.query} size="lg" />
        <div className="lg:border-t lg:border-line lg:pt-(--space-md)">
          <ViewCount battle={battle} lead />
        </div>
      </div>
    </article>
  )
}

function RunnerUp({ battle, rank, ctx }: { battle: BattleHit; rank: number; ctx: RowContext }) {
  return (
    <article className="relative grid grid-cols-[minmax(0,1fr)] gap-(--space-md) sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-center">
      <RankedThumb battle={battle} rank={rank} ctx={ctx} />
      <div className="flex min-w-0 flex-col gap-(--space-xs)">
        <Provenance battle={battle} />
        <h2 className="font-display text-2xl uppercase leading-[0.95] text-fg [overflow-wrap:anywhere]">
          <Link to={battlePath(battle)} className="stretched">
            <Highlight text={battle.name} query={ctx.query} />
          </Link>
        </h2>
        <ViewCount battle={battle} />
      </div>
    </article>
  )
}

function LedgerRow({ battle, rank, ctx }: { battle: BattleHit; rank: number; ctx: RowContext }) {
  return (
    <li className="fixture grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-x-(--space-md) gap-y-(--space-sm) px-0 py-(--space-md) sm:px-(--space-xs) md:grid-cols-[3.5rem_minmax(0,9rem)_minmax(0,1fr)_auto] md:gap-x-(--space-lg) md:py-(--space-lg)">
      <div className="hidden md:block">
        <Marker rank={rank} />
      </div>
      <div className="relative">
        <Thumb battle={battle} ctx={ctx} />
        <span className="score absolute left-0 top-0 z-[2] bg-bg px-(--space-2xs) pt-(--space-3xs) text-base text-fg md:hidden">
          {rank}
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-(--space-xs)">
        <h2 className="font-display text-xl uppercase leading-[0.95] text-fg md:text-2xl">
          <Link to={battlePath(battle)} className="stretched">
            <Highlight text={battle.name} query={ctx.query} />
          </Link>
        </h2>
        <div className="hidden md:block">
          <Corners battle={battle} query={ctx.query} />
        </div>
        <Provenance battle={battle} />
        <div className="md:hidden">
          <Views battle={battle} />
        </div>
      </div>
      <div className="hidden md:block">
        <Views battle={battle} />
      </div>
    </li>
  )
}

export default function Battles() {
  const { q, page, sort: sortBy, league } = battlesRoute.useSearch()
  const { leagueId } = battlesRoute.useLoaderData()
  const navigate = battlesRoute.useNavigate()
  const [searchInput, setSearchInput] = useState(q)

  const { data, isLoading, isFetching, isError, error } = useBattlesSearch({
    query: q,
    sortBy,
    page,
    leagueId,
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

  const searchParams = { ...BATTLES_SEARCH_DEFAULTS, q, sort: sortBy, league }
  const leadPictureId = battles.find((battle) => youtubeCardThumbnailUrl(battle.youtubeId))?._id
  const ctx: RowContext = { query: q, leadPictureId }
  const firstRank = (page - 1) * BATTLES_PAGE_SIZE + 1
  const showsPodium = !q && page === 1 && battles.length >= 4
  const podium = showsPodium ? battles.slice(0, 3) : []
  const ledger = showsPodium ? battles.slice(3) : battles
  const ledgerStart = firstRank + podium.length
  const boardTitle = sortBy === 'highest_viewed' ? 'Most viewed' : 'Freshly transcribed'

  return (
    <div className="shell pb-(--space-3xl) pt-(--space-2xl) lg:pt-(--space-3xl)">
      <header className="flex flex-col gap-(--space-lg)">
        <div className="flex flex-wrap items-end justify-between gap-x-(--space-xl) gap-y-(--space-md)">
          <div className="min-w-0">
            <h1 className="font-display text-display-l uppercase leading-[0.85] text-fg">Battles</h1>
            <p className="mt-(--space-sm) max-w-[52ch] text-base leading-normal text-fg-muted">
              Every battle with a published transcript, ranked like a results
              board. Open one to read the bars in sync with the video.
            </p>
          </div>
          <p className="flex items-baseline gap-(--space-xs)">
            <span className="score text-5xl text-fg sm:text-6xl">
              {isLoading && !data ? '-' : totalHits.toLocaleString()}
            </span>
            <span className="label text-fg-subtle">
              {totalHits === 1 ? 'battle' : 'battles'}
            </span>
          </p>
        </div>

        <div className="sticky top-14 z-30 -mx-4 flex flex-col gap-(--space-sm) bg-bg px-4 py-(--space-sm) sm:-mx-6 sm:px-6 md:flex-row md:items-center lg:-mx-8 lg:px-8">
          <div className="flex min-w-0 flex-1 gap-(--space-sm)">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                aria-hidden="true"
              />
              <input
                id="battle-search-input"
                type="text"
                aria-label="Filter battles"
                placeholder="Search a matchup, a league, or a line you remember…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-11 w-full bg-surface pl-10 pr-3 text-base text-fg outline-none transition-colors placeholder:text-fg-subtle focus-visible:ring-2 focus-visible:ring-focus"
              />
            </div>
            <LeagueFilter
              id="battle-league-filter"
              value={league}
              onChange={(next) =>
                navigate({ search: (prev) => ({ ...prev, league: next, page: 1 }), replace: true, resetScroll: false })
              }
              className="w-32 shrink-0 sm:w-44"
            />
          </div>

          <nav
            aria-label="Sort battles"
            id="battle-sort-select"
            className="grid shrink-0 grid-cols-2 bg-surface p-(--space-3xs)"
          >
            {SORTS.map(({ value, label }) => {
              const active = sortBy === value
              return (
                <Link
                  key={value}
                  to="/battles"
                  search={{ ...searchParams, sort: value, page: 1 }}
                  replace
                  resetScroll={false}
                  activeOptions={{ exact: true }}
                  aria-current={active ? 'true' : undefined}
                  className={`flex h-10 items-center justify-center whitespace-nowrap px-(--space-md) font-display text-base font-semibold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ${
                    active
                      ? 'bg-fg text-fg-inverse'
                      : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      <div className="pt-(--space-xl)">
        {isError ? (
          <ErrorState title="Could not load battles" message={errorMessage} />
        ) : isLoading && !data ? (
          <LoadingRows rows={8} height="h-24" />
        ) : battles.length === 0 ? (
          <EmptyState
            title={q ? `No battles match “${q}”` : league ? 'No battles from this league' : 'No battles yet'}
            hint={
              q
                ? 'Try an emcee alias, or the league name on its own.'
                : league
                  ? 'Pick another league, or clear the filter to see every battle.'
                  : 'Battles appear here once their transcripts are published.'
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
          <div
            className={`flex flex-col gap-(--space-2xl) transition-opacity duration-[--dur-fast] ${
              isFetching ? 'opacity-60' : ''
            }`}
          >
            {podium.length > 0 ? (
              <section aria-label={boardTitle} className="flex flex-col gap-(--space-xl)">
                <Headliner battle={podium[0]!} rank={firstRank} ctx={ctx} />
                <div className="grid gap-(--space-lg) border-t border-line pt-(--space-xl) lg:grid-cols-2 lg:gap-(--space-xl)">
                  {podium.slice(1).map((battle, i) => (
                    <RunnerUp key={battle._id} battle={battle} rank={firstRank + 1 + i} ctx={ctx} />
                  ))}
                </div>
              </section>
            ) : null}

            <section aria-label={q ? `Results for ${q}` : 'All battles'}>
              <div className="mb-(--space-md) flex flex-wrap items-baseline justify-between gap-x-(--space-md) gap-y-(--space-2xs)">
                <h2 className="font-display text-2xl uppercase text-fg">{q ? `Results for “${q}”` : podium.length > 0 ? 'The rest of the board' : boardTitle}</h2>
                <span className="tnum text-xs text-fg-subtle">
                  {ledgerStart}–{ledgerStart + ledger.length - 1} of {totalHits.toLocaleString()}
                </span>
              </div>
              <ol className="flex flex-col gap-(--space-2xs)">
                {ledger.map((battle, i) => (
                  <LedgerRow key={battle._id} battle={battle} rank={ledgerStart + i} ctx={ctx} />
                ))}
              </ol>
            </section>

            <Pagination
              page={page}
              totalPages={totalPages}
              total={totalHits}
              unit={['battle', 'battles']}
              renderLink={(targetPage, children) => (
                <Link to="/battles" search={{ ...searchParams, page: targetPage }} activeOptions={{ exact: true }}>
                  {children}
                </Link>
              )}
            />
          </div>
        )}
        {q ? null : <BattleYearLinks className="mt-(--space-2xl)" />}
      </div>
    </div>
  )
}
