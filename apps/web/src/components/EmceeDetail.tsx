/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Award,
  Instagram,
  MapPin,
  Twitter,
  User,
  Youtube,
} from 'lucide-react'
import { useEmceeBattles, useEmceeDetail } from '#/hooks/use-emcee-detail'
import {
  DataError,
  type EmceeBattle,
  type EmceeBattleOutcome,
  emceeBattleOpponents,
  emceeBattleOutcome,
  formatOpponentAliases,
  formatEmceeLocation,
  resolveEmceeImage,
} from '@battlerapph/data'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { formatShortDate } from '@battlerapph/utils'

interface EmceeDetailProps {
  emceeId: string
}

function battleLeague(battle: EmceeBattle): string {
  return battle.event.league?.name ?? 'Unknown League'
}

const OUTCOME_STYLE: Record<
  EmceeBattleOutcome,
  { label: string; title: string; bar: string; badge: string }
> = {
  won: {
    label: 'W',
    title: 'Won',
    bar: 'bg-success',
    badge: 'bg-success-soft text-success',
  },
  lost: {
    label: 'L',
    title: 'Lost',
    bar: 'bg-destructive',
    badge: 'bg-destructive-soft text-destructive',
  },
}

function OutcomeBadge({ outcome }: { outcome: EmceeBattleOutcome }) {
  const style = OUTCOME_STYLE[outcome]
  return (
    <span
      title={style.title}
      className={`mr-2 inline-flex h-5 w-5 items-center justify-center align-middle font-sans text-2xs font-bold ${style.badge}`}
    >
      <span aria-hidden="true">{style.label}</span>
      <span className="sr-only">{style.title}</span>
    </span>
  )
}

function Stat({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string
  value: string
  hint?: string
  accent?: boolean
}) {
  return (
    <div className="min-w-0 px-4 py-3">
      <p className="label text-fg-subtle">{label}</p>
      <p
        className={`tnum mt-1.5 truncate text-xl font-bold ${
          accent ? 'text-accent' : 'text-fg'
        }`}
      >
        {value}
      </p>
      {hint ? <p className="mt-0.5 truncate text-2xs text-fg-subtle">{hint}</p> : null}
    </div>
  )
}

export default function EmceeDetail({ emceeId }: EmceeDetailProps) {
  const [battleSort, setBattleSort] = useState<'recent' | 'highest_viewed'>('recent')
  const [leagueFilter, setLeagueFilter] = useState('All')

  const {
    data: emcee,
    isLoading: isEmceeLoading,
    isError: isEmceeError,
    error: emceeError,
  } = useEmceeDetail(emceeId)

  const { data: battles = [], isLoading: isBattlesLoading } = useEmceeBattles(
    emcee?._id,
  )

  const uniqueLeagues = useMemo(
    () => Array.from(new Set(battles.map(battleLeague))),
    [battles],
  )

  const filteredBattles = useMemo(() => {
    return battles.filter(
      (battle) => leagueFilter === 'All' || battleLeague(battle) === leagueFilter,
    )
  }, [battles, leagueFilter])

  const sortedBattles = useMemo(() => {
    return [...filteredBattles].sort((a, b) => {
      if (battleSort === 'highest_viewed') {
        return (b.youtubeViews ?? 0) - (a.youtubeViews ?? 0)
      }
      return new Date(b.event.date).getTime() - new Date(a.event.date).getTime()
    })
  }, [filteredBattles, battleSort])

  const totalViews = useMemo(
    () => battles.reduce((sum, battle) => sum + (battle.youtubeViews ?? 0), 0),
    [battles],
  )

  const averageViews =
    battles.length > 0 ? Math.round(totalViews / battles.length) : 0

  const errorMessage =
    emceeError instanceof DataError
      ? emceeError.message
      : emceeError instanceof Error
        ? emceeError.message
        : 'Unable to load emcee profile'

  if (isEmceeLoading) {
    return (
      <div className="shell py-10" role="status" aria-live="polite">
        <span className="sr-only">Loading profile…</span>
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="h-32 w-32 shrink-0 animate-pulse bg-surface-2 sm:h-40 sm:w-40" />
          <div className="min-w-0 flex-1">
            <div className="h-4 w-24 animate-pulse bg-surface-2" />
            <div className="mt-4 h-10 w-2/3 animate-pulse bg-surface-2" />
            <div className="mt-4 h-3 w-full animate-pulse bg-surface-2" />
            <div className="mt-2 h-3 w-4/5 animate-pulse bg-surface-2" />
          </div>
        </div>
        <div className="mt-10">
          <LoadingRows rows={6} height="h-16" />
        </div>
      </div>
    )
  }

  if (isEmceeError || !emcee) {
    return (
      <div className="shell py-16">
        <ErrorState
          title={isEmceeError ? 'Could not load this profile' : 'Emcee not found'}
          message={isEmceeError ? errorMessage : 'This profile is not in the archive.'}
        />
        <Link
          to="/emcees"
          search={{ q: '', page: 1, sort: 'alias_asc' }}
          className="mt-5 inline-flex items-center gap-2 whitespace-nowrap border border-line-strong px-3 py-2 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All emcees
        </Link>
      </div>
    )
  }

  const location = formatEmceeLocation(emcee.hometown)
  const avatarUrl = resolveEmceeImage(emcee)
  const bio = emcee.longDescription ?? emcee.shortDescription ?? ''
  const fullName = [emcee.firstName, emcee.lastName].filter(Boolean).join(' ')
  const socialLinks = [
    { key: 'twitter', href: emcee.twitter, Icon: Twitter, label: 'Twitter' },
    { key: 'instagram', href: emcee.instagram, Icon: Instagram, label: 'Instagram' },
    { key: 'youtube', href: emcee.youtube, Icon: Youtube, label: 'YouTube' },
  ].filter((link) => Boolean(link.href))

  return (
    <div className="pb-16">
      <section className="border-b border-line-strong bg-bg-inset">
        <div className="shell py-6 sm:py-8">
          <Link
            to="/emcees"
            search={{ q: '', page: 1, sort: 'alias_asc' }}
            className="label inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All emcees
          </Link>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:gap-7">
            <div className="h-28 w-28 shrink-0 overflow-hidden bg-surface sm:h-40 sm:w-40">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center">
                  <User className="h-10 w-10 text-fg-subtle" aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="font-display text-display-s text-fg">{emcee.alias}</h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                {fullName ? (
                  <span className="text-sm text-fg-muted">{fullName}</span>
                ) : null}
                {location ? (
                  <span className="flex items-center gap-1.5 text-sm text-fg-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    {location}
                  </span>
                ) : null}
              </div>

              {bio ? (
                <p className="mt-4 max-w-measure border-t border-line pt-4 text-sm leading-normal text-fg-muted">
                  {bio}
                </p>
              ) : null}

              {socialLinks.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {socialLinks.map(({ key, href, Icon, label }) => (
                    <a
                      key={key}
                      href={href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-line px-2.5 py-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-accent-line hover:text-accent"
                    >
                      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line" aria-label="Career record">
        <div className="shell">
          <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5">
            <div className="bg-bg">
              <Stat
                label="Record"
                value={`${emcee.wins}–${emcee.losses}`}
                hint="FlipTop 1v1 wins–losses"
                accent
              />
            </div>
            <div className="bg-bg">
              <Stat label="Win rate" value={`${emcee.winRate}%`} hint="FlipTop 1v1" />
            </div>
            <div className="bg-bg">
              <Stat
                label="Battles"
                value={battles.length.toLocaleString()}
                hint="In the archive"
              />
            </div>
            <div className="bg-bg">
              <Stat
                label="Total views"
                value={totalViews.toLocaleString()}
                hint="YouTube"
              />
            </div>
            <div className="bg-bg">
              <Stat
                label="Avg / battle"
                value={averageViews.toLocaleString()}
                hint="Mean views"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="shell pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)] lg:gap-12">
          <div className="min-w-0 space-y-10">

            <section>
              <div className="section-head">
                <h2>Battle history</h2>
                <span className="tnum text-2xs uppercase tracking-label text-fg-subtle">
                  {sortedBattles.length} of {battles.length}
                </span>
              </div>

              {battles.length > 0 ? (
                <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex shrink-0 items-center gap-2">
                    <label htmlFor="emcee-league-filter" className="label text-fg-subtle">
                      League
                    </label>
                    <select
                      id="emcee-league-filter"
                      value={leagueFilter}
                      onChange={(e) => setLeagueFilter(e.target.value)}
                      className="max-w-[11rem] cursor-pointer truncate border border-line bg-surface px-2 py-1.5 text-xs text-fg outline-none transition-colors focus:border-line-strong"
                    >
                      <option value="All">All leagues</option>
                      {uniqueLeagues.map((league) => (
                        <option key={league} value={league}>
                          {league}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <label htmlFor="emcee-battle-sort" className="label text-fg-subtle">
                      Sort
                    </label>
                    <select
                      id="emcee-battle-sort"
                      value={battleSort}
                      onChange={(e) =>
                        setBattleSort(e.target.value as 'recent' | 'highest_viewed')
                      }
                      className="cursor-pointer border border-line bg-surface px-2 py-1.5 text-xs text-fg outline-none transition-colors focus:border-line-strong"
                    >
                      <option value="recent">Most recent</option>
                      <option value="highest_viewed">Most viewed</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {isBattlesLoading ? (
                <LoadingRows rows={6} height="h-16" />
              ) : sortedBattles.length === 0 ? (
                <EmptyState
                  title={
                    battles.length === 0
                      ? 'No battles logged yet'
                      : 'No battles in that league'
                  }
                  hint={
                    battles.length === 0
                      ? 'Battles appear here once they are added to the archive.'
                      : 'Pick a different league to see more.'
                  }
                  action={
                    battles.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setLeagueFilter('All')}
                        className="whitespace-nowrap border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
                      >
                        All leagues
                      </button>
                    ) : undefined
                  }
                />
              ) : (
                <ul className="rows border-y border-line">
                  {sortedBattles.map((battle) => {
                    const opponents = emceeBattleOpponents(battle, emcee._id)
                    const firstOpponent = opponents?.[0]
                    const soleOpponent = opponents?.length === 1 ? opponents[0] : null
                    const opponentAvatar = firstOpponent
                      ? resolveEmceeImage(firstOpponent)
                      : null
                    const opponentPath = soleOpponent
                      ? `/emcees/${soleOpponent.slug ?? soleOpponent._id}`
                      : null
                    const battleHref = `/battles/${battle.slug ?? battle._id}`
                    const outcome = emceeBattleOutcome(battle, emcee._id)

                    return (
                      <li
                        key={battle._id}
                        className="group relative flex items-center gap-3 py-3 pl-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface sm:gap-4"
                      >
                        {outcome ? (
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-2 left-0 w-[3px] ${OUTCOME_STYLE[outcome].bar}`}
                          />
                        ) : null}
                        <div className="h-11 w-11 shrink-0 overflow-hidden bg-bg-inset">
                          {opponentAvatar ? (
                            <img
                              src={opponentAvatar}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center">
                              <User className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base text-fg sm:text-lg">
                            {outcome ? <OutcomeBadge outcome={outcome} /> : null}
                            {opponents ? (
                              <span className="text-fg-subtle">vs </span>
                            ) : null}
                            <Link
                              to={battleHref}
                              className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accent"
                            >
                              {opponents
                                ? formatOpponentAliases(opponents) || 'Unknown'
                                : battle.name}
                            </Link>
                          </p>
                          <p className="mt-0.5 truncate text-2xs uppercase tracking-label text-fg-subtle">
                            {battleLeague(battle)} · {battle.event.name}
                          </p>
                        </div>

                        <div className="hidden shrink-0 flex-col items-end gap-0.5 sm:flex">
                          <span className="tnum text-sm text-fg-muted">
                            {(battle.youtubeViews ?? 0).toLocaleString()}
                          </span>
                          <span className="tnum text-2xs text-fg-subtle">
                            {formatShortDate(battle.event.date)}
                          </span>
                        </div>

                        {opponentPath ? (
                          <Link
                            to={opponentPath}
                            className="relative z-10 hidden shrink-0 whitespace-nowrap border border-line px-2.5 py-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-accent hover:text-accent lg:block"
                          >
                            Profile
                          </Link>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="invisible hidden shrink-0 whitespace-nowrap border border-line px-2.5 py-1.5 text-2xs font-bold uppercase tracking-label lg:block"
                          >
                            Profile
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-10">
            {emcee.accolades.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>Accolades</h2>
                </div>
                <ul className="rows border-y border-line">
                  {emcee.accolades.map((accolade) => (
                    <li key={accolade} className="flex items-start gap-2.5 py-2.5">
                      <Award
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 text-sm leading-normal text-fg">
                        {accolade}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section>
              <div className="section-head">
                <h2>Leagues</h2>
              </div>
              {uniqueLeagues.length === 0 ? (
                <p className="text-xs leading-normal text-fg-muted">
                  No league appearances recorded yet.
                </p>
              ) : (
                <ul className="rows border-y border-line">
                  {uniqueLeagues.map((league) => {
                    const count = battles.filter(
                      (b) => battleLeague(b) === league,
                    ).length
                    return (
                      <li
                        key={league}
                        className="flex items-baseline justify-between gap-3 py-2.5"
                      >
                        <span className="min-w-0 truncate text-sm text-fg">{league}</span>
                        <span className="tnum shrink-0 text-2xs text-fg-subtle">
                          {count}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
