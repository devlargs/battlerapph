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
  { label: string; title: string; badge: string }
> = {
  won: {
    label: 'W',
    title: 'Won',
    badge: 'bg-success-soft text-success',
  },
  lost: {
    label: 'L',
    title: 'Lost',
    badge: 'bg-destructive-soft text-destructive',
  },
}

function OutcomeBadge({ outcome }: { outcome: EmceeBattleOutcome }) {
  const style = OUTCOME_STYLE[outcome]
  return (
    <span
      title={style.title}
      className={`score inline-flex h-8 w-8 items-center justify-center text-lg ${style.badge}`}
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
    <div className={`min-w-0 px-4 py-4 sm:px-5 ${accent ? 'bg-fg text-fg-inverse' : 'bg-bg'}`}>
      <p className={`label ${accent ? 'text-fg-inverse/70' : 'text-fg-subtle'}`}>{label}</p>
      <p className={`score mt-2 truncate text-4xl sm:text-5xl ${accent ? 'text-fg-inverse' : 'text-fg'}`}>
        {value}
      </p>
      {hint ? (
        <p className={`mt-1 truncate text-xs ${accent ? 'text-fg-inverse/70' : 'text-fg-subtle'}`}>
          {hint}
        </p>
      ) : null}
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
          <div className="aspect-square w-40 shrink-0 animate-pulse bg-surface-2 sm:w-52" />
          <div className="min-w-0 flex-1">
            <div className="h-4 w-24 animate-pulse bg-surface-2" />
            <div className="mt-4 h-16 w-2/3 animate-pulse bg-surface-2" />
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
          className="mt-5 inline-flex h-11 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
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
      <section className="border-b border-line-strong">
        <div className="shell pb-8 pt-6 sm:pb-10 sm:pt-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
            <Link
              to="/emcees"
              search={{ q: '', page: 1, sort: 'alias_asc' }}
              className="wiki inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All emcees
            </Link>
          </nav>

          <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
            <div className="aspect-square w-40 overflow-hidden border border-line bg-surface sm:w-full">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-[image:var(--hatch)]">
                  <User className="h-10 w-10 text-fg-subtle" aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-col">
              <h1 className="font-display text-display-l uppercase text-fg">{emcee.alias}</h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-fg-muted">
                {fullName ? <span>{fullName}</span> : null}
                {location ? (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
                    {location}
                  </span>
                ) : null}
              </div>

              {bio ? (
                <p className="mt-5 max-w-measure text-base leading-loose text-fg-muted">
                  {bio}
                </p>
              ) : null}

              {socialLinks.length > 0 ? (
                <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {socialLinks.map(({ key, href, Icon, label }) => (
                    <li key={key}>
                      <a
                        href={href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wiki inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-fg-muted sm:min-h-0"
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line-strong" aria-label="Career record">
        <div className="shell px-0 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-px bg-line lg:grid-cols-5 [&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
            <Stat
              label="Record"
              value={`${emcee.wins}–${emcee.losses}`}
              hint="FlipTop 1v1 wins–losses"
              accent
            />
            <Stat label="Win rate" value={`${emcee.winRate}%`} hint="FlipTop 1v1" />
            <Stat
              label="Battles"
              value={battles.length.toLocaleString()}
              hint="In the archive"
            />
            <Stat
              label="Total views"
              value={totalViews.toLocaleString()}
              hint="YouTube"
            />
            <Stat
              label="Avg / battle"
              value={averageViews.toLocaleString()}
              hint="Mean views"
            />
          </div>
        </div>
      </section>

      <div className="shell pt-10 sm:pt-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <section>
              <div className="section-head">
                <h2>Battle history</h2>
                <span className="tnum text-xs uppercase tracking-label text-fg-subtle">
                  {sortedBattles.length} of {battles.length}
                </span>
              </div>

              {battles.length > 0 ? (
                <div className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5">
                  <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <label htmlFor="emcee-league-filter" className="label text-fg-subtle">
                      League
                    </label>
                    <select
                      id="emcee-league-filter"
                      value={leagueFilter}
                      onChange={(e) => setLeagueFilter(e.target.value)}
                      className="h-11 w-full min-w-0 cursor-pointer truncate border border-line-strong bg-surface px-3 text-sm text-fg outline-none transition-colors focus:border-fg sm:h-10 sm:max-w-[14rem]"
                    >
                      <option value="All">All leagues</option>
                      {uniqueLeagues.map((league) => (
                        <option key={league} value={league}>
                          {league}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <label htmlFor="emcee-battle-sort" className="label text-fg-subtle">
                      Sort
                    </label>
                    <select
                      id="emcee-battle-sort"
                      value={battleSort}
                      onChange={(e) =>
                        setBattleSort(e.target.value as 'recent' | 'highest_viewed')
                      }
                      className="h-11 w-full min-w-0 cursor-pointer border border-line-strong bg-surface px-3 text-sm text-fg outline-none transition-colors focus:border-fg sm:h-10 sm:w-auto"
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
                        className="h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
                      >
                        All leagues
                      </button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="hidden grid-cols-[2.5rem_5.5rem_minmax(0,1fr)_6.5rem] gap-x-4 border-b border-line px-2 pb-2 sm:grid"
                  >
                    <span className="label text-fg-subtle">Res</span>
                    <span className="label text-fg-subtle">Date</span>
                    <span className="label text-fg-subtle">Opponent · Event</span>
                    <span className="label text-right text-fg-subtle">Views</span>
                  </div>
                  <ul className="rows border-b border-line">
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
                      const eventHref = `/events/${battle.event.slug ?? battle.event._id}`
                      const league = battleLeague(battle)
                      const outcome = emceeBattleOutcome(battle, emcee._id)

                      return (
                        <li
                          key={battle._id}
                          className="fixture grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-3 px-2 sm:grid-cols-[2.5rem_5.5rem_minmax(0,1fr)_6.5rem] sm:gap-x-4"
                        >
                          <span className="flex items-center">
                            {outcome ? (
                              <OutcomeBadge outcome={outcome} />
                            ) : opponentPath ? (
                              <Link
                                to={opponentPath}
                                aria-label={`${soleOpponent?.alias ?? 'Opponent'} profile`}
                                className="over-stretched block h-8 w-8 overflow-hidden border border-line bg-bg-inset"
                              >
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
                              </Link>
                            ) : (
                              <span className="h-8 w-8 border border-line bg-bg-inset" />
                            )}
                          </span>

                          <span className="tnum hidden text-sm text-fg-muted sm:block">
                            {formatShortDate(battle.event.date)}
                          </span>

                          <div className="min-w-0">
                            <p className="truncate font-display text-xl uppercase leading-tight text-fg">
                              {opponents ? <span className="text-fg-subtle">vs </span> : null}
                              <Link to={battleHref} className="stretched">
                                {opponents
                                  ? formatOpponentAliases(opponents) || 'Unknown'
                                  : battle.name}
                              </Link>
                            </p>
                            <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-sm text-fg-muted">
                              <span className="tnum sm:hidden">{formatShortDate(battle.event.date)} ·</span>
                              <Link
                                to="/battles"
                                search={{ q: league, page: 1, sort: 'recent', league: '', event: '' }}
                                className="over-stretched wiki whitespace-nowrap font-medium text-fg"
                              >
                                {league}
                              </Link>
                              <span aria-hidden="true">·</span>
                              <Link
                                to={eventHref}
                                className="over-stretched wiki min-w-0 truncate"
                              >
                                {battle.event.name}
                              </Link>
                              {opponentPath && outcome ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <Link
                                    to={opponentPath}
                                    className="over-stretched wiki whitespace-nowrap"
                                  >
                                    {soleOpponent?.alias ?? 'Opponent'}’s profile
                                  </Link>
                                </>
                              ) : null}
                            </p>
                          </div>

                          <span className="tnum text-right text-sm text-fg-muted">
                            {(battle.youtubeViews ?? 0).toLocaleString()}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-10">
            {emcee.accolades.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>Accolades</h2>
                </div>
                <ul className="rows border-b border-line">
                  {emcee.accolades.map((accolade) => (
                    <li key={accolade} className="flex items-start gap-2.5 py-3">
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
                <p className="text-sm leading-normal text-fg-muted">
                  No league appearances recorded yet.
                </p>
              ) : (
                <ul className="rows border-b border-line">
                  {uniqueLeagues.map((league) => {
                    const count = battles.filter(
                      (b) => battleLeague(b) === league,
                    ).length
                    const isActive = leagueFilter === league
                    return (
                      <li key={league}>
                        <button
                          type="button"
                          onClick={() => setLeagueFilter(isActive ? 'All' : league)}
                          aria-pressed={isActive}
                          className={`flex min-h-11 w-full items-baseline justify-between gap-3 py-2.5 text-left transition-colors duration-[--dur-fast] ease-out hover:text-fg ${
                            isActive ? 'text-fg' : 'text-fg-muted'
                          }`}
                        >
                          <span className={`min-w-0 truncate text-sm ${isActive ? 'font-semibold underline decoration-accent decoration-2 underline-offset-4' : ''}`}>
                            {league}
                          </span>
                          <span className="score shrink-0 text-lg text-fg">{count}</span>
                        </button>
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
