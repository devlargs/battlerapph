/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Calendar,
  // Coffee,        - section 10 (commented out below)
  Eye,
  ImageIcon,
  MapPin,
  Play,
  // Quote,         - section 7 (commented out below)
  Search,
  // ShieldCheck,   - section 10 (commented out below)
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

// section 10 (commented out below)
// import { KOFI_DONORS, TOP_CONTRIBUTORS } from '../data';
import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state';
import { useBattlesSearch } from '#/hooks/use-battles';
import { useEmceesSearch, useRandomEmceeNames } from '#/hooks/use-emcees';
import { useEventsSearch } from '#/hooks/use-events';
import { useHomeBattles } from '#/hooks/use-home-battles';
import { useLocations } from '#/hooks/use-locations';
// section 7 (commented out below)
// import { useReferenceLeaderboards } from '#/hooks/use-reference-leaderboards';
import { useSiteStats } from '#/hooks/use-site-stats';
import {
  battlePath,
  DataError,
  emceePath,
  eventPath,
  HOME_ROSTER_POOL as ROSTER_POOL,
  homeBattleLeague,
  homeBattlePath,
  homeBattleThumbnail,
  locationPath,
  type HomeBattleEmcee,
} from '@battlerapph/data';
import CountUp from '#/components/ui/CountUp';
import {
  battleTypeLabel,
  formatIsoDate,
  formatMonthYearLabel,
  youtubeThumbnailUrl,
} from '@battlerapph/utils';

const BATTLES_SEARCH = {
  q: '',
  page: 1,
  sort: 'highest_viewed',
  league: '',
  event: '',
} as const;

const EMCEES_SEARCH = { q: '', page: 1, sort: 'alias_asc' } as const;

const ROSTER_SHOWN = 16;

const EVENTS_SEARCH = { q: '', page: 1, sort: 'date_desc', league: '' } as const;

function Band({
  title,
  kicker,
  action,
  children,
}: {
  title: string;
  kicker?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="pt-12 sm:pt-16">
      <div className="section-head">
        <h2>{title}</h2>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          {kicker ? (
            <span className="text-sm text-fg-subtle">{kicker}</span>
          ) : null}
          {action}
        </div>
      </div>
      {children}
    </section>
  );
}

function BandLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-display text-base font-semibold uppercase tracking-[0.04em] text-fg underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent"
    >
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

function EmceeLinks({ emcees }: { emcees: HomeBattleEmcee[] }) {
  if (emcees.length === 0) return null;
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
      {emcees.map((emcee, i) => (
        <span key={emcee._id} className="inline-flex min-w-0 items-center gap-2">
          {i > 0 ? <span className="text-xs text-fg-subtle">vs</span> : null}
          <span
            className={`h-2 w-2 shrink-0 ${i === 0 ? 'bg-mc-1' : i === 1 ? 'bg-mc-2' : 'bg-mc-3'}`}
            aria-hidden="true"
          />
          <Link to={emceePath(emcee)} className="over-stretched wiki truncate">
            {emcee.alias}
          </Link>
        </span>
      ))}
    </p>
  );
}

export default function Home() {
  const {
    featured,
    recentBattles,
    isFeaturedLoading,
    isRecentLoading,
    isError: isHomeBattlesError,
    error: homeBattlesError,
  } = useHomeBattles();

  const { data: stats } = useSiteStats();
  const { data: topBattles, isLoading: isTopBattlesLoading } = useBattlesSearch({
    query: '',
    sortBy: 'highest_viewed',
    page: 1,
  });
  const { data: roster } = useEmceesSearch({
    query: '',
    sortBy: 'alias_asc',
    page: 1,
    limit: ROSTER_POOL,
  });

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const { data: tickerRoster } = useRandomEmceeNames({ enabled: isMounted });
  const { data: latestEvents, isLoading: isEventsLoading } = useEventsSearch({
    query: '',
    sortBy: 'date_desc',
    page: 1,
  });
  const { data: venues } = useLocations();
  // section 7 (commented out below)
  // const { data: leaderboards } = useReferenceLeaderboards(8);

  const featuredBattle = featured?.battle;
  const featuredEmcees = featuredBattle?.emcees ?? [];
  const featuredMonthLabel = featured?.monthYear
    ? formatMonthYearLabel(featured.monthYear)
    : null;
  const featuredThumb = featuredBattle ? homeBattleThumbnail(featuredBattle) : null;

  const homeBattlesErrorMessage =
    homeBattlesError instanceof DataError
      ? homeBattlesError.message
      : homeBattlesError instanceof Error
        ? homeBattlesError.message
        : 'Unable to load battles';

  const rosterHits = useMemo(
    () =>
      (roster?.hits ?? [])
        .filter((emcee) => emcee.imageSource?.trim())
        .slice(0, ROSTER_SHOWN),
    [roster],
  );

  const tickerNames = useMemo(
    () => (tickerRoster ?? []).filter(Boolean),
    [tickerRoster],
  );
  // section 7 (commented out below)
  // const referencedEmcees = leaderboards?.referencedEmcees?.slice(0, 6) ?? [];
  const venueList = venues?.locations ?? [];

  return (
    <div className="pb-0">

      <section
        aria-label="Featured battle"
        className="keep-dark relative overflow-hidden border-b border-line-strong"
      >
        {isHomeBattlesError ? (
          <div className="shell py-12">
            <ErrorState
              title="Could not load the featured battle"
              message={homeBattlesErrorMessage}
            />
          </div>
        ) : isFeaturedLoading ? (
          <div className="shell py-16 sm:py-20" role="status" aria-live="polite">
            <span className="sr-only">Loading featured battle…</span>
            <div className="h-6 w-44 animate-pulse bg-surface-2" />
            <div className="mt-8 h-16 w-4/5 animate-pulse bg-surface-2 sm:h-24" />
            <div className="mt-3 h-16 w-3/5 animate-pulse bg-surface-2 sm:h-24" />
            <div className="mt-10 h-12 w-56 animate-pulse bg-surface-2" />
          </div>
        ) : !featuredBattle ? (
          <div className="shell py-14">
            <EmptyState
              title="No featured battle this month"
              hint="Nothing has been picked yet. Browse the full directory in the meantime."
              action={
                <Link
                  to="/battles"
                  search={BATTLES_SEARCH}
                  className="inline-flex min-h-11 items-center whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
                >
                  All battles
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {featuredThumb ? (
              <div className="absolute inset-0" aria-hidden="true">
                <img
                  src={featuredThumb}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-30"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: 'var(--scrim)' }}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: 'var(--scrim-flat)' }}
                />
              </div>
            ) : null}

            <div className="shell relative grid gap-8 py-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end lg:gap-12">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="strap strap-accent">Battle of the month</span>
                  {featuredMonthLabel ? (
                    <span className="strap">{featuredMonthLabel}</span>
                  ) : null}
                  {featuredBattle.event.league ? (
                    <Link
                      to="/events"
                      search={{ ...EVENTS_SEARCH, league: featuredBattle.event.league._id }}
                      className="label wiki text-fg-muted"
                    >
                      {homeBattleLeague(featuredBattle)}
                    </Link>
                  ) : (
                    <span className="label text-fg-muted">
                      {homeBattleLeague(featuredBattle)}
                    </span>
                  )}
                </div>

                <h1 className="mt-6 font-display text-display font-extrabold text-fg">
                  {featuredEmcees.length === 2 ? (
                    <>
                      <Link
                        to={emceePath(featuredEmcees[0])}
                        className="block border-l-[6px] border-mc-1 pl-3 transition-colors hover:text-accent sm:pl-4"
                      >
                        {featuredEmcees[0].alias}
                      </Link>
                      <span className="my-1 block pl-[calc(6px+0.75rem)] font-sans text-xl font-medium normal-case leading-none text-fg-subtle sm:pl-[calc(6px+1rem)] sm:text-2xl">
                        vs
                      </span>
                      <Link
                        to={emceePath(featuredEmcees[1])}
                        className="block border-l-[6px] border-mc-2 pl-3 transition-colors hover:text-accent sm:pl-4"
                      >
                        {featuredEmcees[1].alias}
                      </Link>
                    </>
                  ) : (
                    featuredBattle.name
                  )}
                </h1>

                <dl className="mt-8 grid max-w-xl grid-cols-[minmax(0,1fr)_auto] border-y border-line-strong">
                  <div className="min-w-0 py-3 pr-4">
                    <dt className="label text-fg-subtle">Event</dt>
                    <dd className="mt-1.5 truncate text-sm text-fg">
                      <Link
                        to="/events/$eventId"
                        params={{ eventId: featuredBattle.event._id }}
                        className="wiki"
                      >
                        {featuredBattle.event.name}
                      </Link>
                    </dd>
                  </div>
                  <div className="border-l border-line-strong py-3 pl-4">
                    <dt className="label text-fg-subtle">Views</dt>
                    <dd className="score mt-1.5 flex items-center gap-1.5 text-xl text-fg">
                      <Eye className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                      {(featuredBattle.youtubeViews ?? 0).toLocaleString()}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to={homeBattlePath(featuredBattle)}
                    id="featured-play-btn"
                    className="inline-flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap bg-accent px-5 font-display text-lg font-bold uppercase tracking-[0.04em] text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
                  >
                    <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                    Watch with transcript
                  </Link>
                </div>
              </div>

              {featuredThumb ? (
                <Link
                  to={homeBattlePath(featuredBattle)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="group relative hidden aspect-video w-full overflow-hidden border border-line-strong lg:block"
                >
                  <img
                    src={featuredThumb}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-opacity duration-[--dur] group-hover:opacity-85"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-fg px-3 py-2 text-fg-inverse">
                    <span className="truncate font-display text-base font-bold uppercase leading-none">
                      {featuredBattle.name}
                    </span>
                    <Play className="h-4 w-4 shrink-0 fill-current" />
                  </span>
                </Link>
              ) : null}
            </div>
          </>
        )}
      </section>

      {tickerNames.length > 6 ? (
        <div
          className="keep-dark border-b border-line bg-bg-inset py-2.5"
          aria-hidden="true"
        >
          <div className="ticker">
            {[0, 1].map((track) => (
              <div key={track} className="ticker-track">
                {tickerNames.map((name, i) => (
                  <span
                    key={`${track}-${name}-${i}`}
                    className="flex shrink-0 items-center font-display text-lg font-semibold uppercase text-fg-subtle"
                  >
                    {name}
                    <span className="ml-6 inline-block h-1.5 w-1.5 bg-line-strong" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <section aria-label="Archive size" className="border-b border-line-strong bg-bg-inset">
        <ul className="shell grid grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Battles', value: stats?.battles, to: '/battles' },
            { label: 'Emcees', value: stats?.emcees, to: '/emcees' },
            { label: 'Events', value: stats?.events, to: '/events' },
            { label: 'Venues', value: stats?.locations, to: '/locations' },
          ].map((stat, index) => (
            <li
              key={stat.label}
              className={`min-w-0 border-line ${index % 2 === 1 ? 'border-l' : ''} ${index > 1 ? 'border-t lg:border-t-0' : ''} ${index === 2 ? 'lg:border-l' : ''}`}
            >
              <Link
                to={stat.to}
                className="group flex h-full flex-col justify-between gap-3 px-3 py-5 transition-colors hover:bg-surface sm:px-5 sm:py-7"
              >
                <CountUp value={stat.value} className="stat-figure" />
                <span className="flex items-center justify-between gap-2 font-display text-base font-semibold uppercase tracking-[0.04em] text-fg-muted transition-colors group-hover:text-fg">
                  {stat.label}
                  <ArrowRight className="h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="shell">

        <Band
          title="Freshly transcribed"
          kicker="Bar-for-bar, timestamped"
          action={<BandLink to="/battles">All battles</BandLink>}
        >
          {isHomeBattlesError ? (
            <ErrorState message={homeBattlesErrorMessage} />
          ) : isRecentLoading ? (
            <LoadingGrid items={4} />
          ) : recentBattles.length === 0 ? (
            <EmptyState
              title="No transcripts yet"
              hint="Battles appear here once their verses are published."
            />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentBattles.map((battle, index) => {
                const thumb = homeBattleThumbnail(battle);
                const isLead = index === 0;

                return (
                  <li
                    key={battle._id}
                    className={`tile ${isLead ? 'sm:col-span-2 lg:row-span-2' : ''}`}
                  >
                    <div
                      className={`tile-art aspect-video ${isLead ? 'lg:aspect-auto lg:min-h-[18rem] lg:flex-1 lg:[&>img]:absolute lg:[&>img]:inset-0' : ''}`}
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon
                            className="h-6 w-6 text-fg-subtle"
                            aria-hidden="true"
                          />
                        </span>
                      )}
                      <span className="strap absolute left-0 top-0 z-[2]">
                        {homeBattleLeague(battle)}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3 p-4">
                      <h3
                        className={`font-display font-bold uppercase leading-[0.95] text-fg ${isLead ? 'text-3xl sm:text-4xl' : 'text-xl'}`}
                      >
                        <Link to={homeBattlePath(battle)} className="stretched">
                          {battle.name}
                        </Link>
                      </h3>

                      <EmceeLinks emcees={battle.emcees} />

                      <p className="truncate border-t border-line pt-3 text-xs text-fg-subtle">
                        <Link
                          to="/events/$eventId"
                          params={{ eventId: battle.event._id }}
                          className="over-stretched wiki"
                        >
                          {battle.event.name}
                        </Link>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Band>

        <Band
          title="Most watched"
          kicker="By YouTube view count"
          action={<BandLink to="/battles">All battles</BandLink>}
        >
          {isTopBattlesLoading ? (
            <LoadingGrid items={6} />
          ) : (
            <ol className="rows border-b border-line">
              {(topBattles?.hits ?? []).slice(0, 8).map((battle, index) => {
                const thumb = youtubeThumbnailUrl(battle.youtubeId);
                const aliases = battle.emceeAliases ?? [];
                const ids = battle.emceeIds ?? [];
                return (
                  <li
                    key={battle._id}
                    className="fixture grid-cols-[2rem_5.5rem_minmax(0,1fr)] sm:grid-cols-[3rem_8rem_minmax(0,1fr)_auto]"
                  >
                    <span
                      className={`score text-right text-2xl sm:text-4xl ${index === 0 ? 'text-accent' : 'text-fg-subtle'}`}
                    >
                      {index + 1}
                    </span>

                    <div className="relative aspect-video w-full overflow-hidden bg-bg-inset">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon
                            className="h-5 w-5 text-fg-subtle"
                            aria-hidden="true"
                          />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold uppercase leading-tight text-fg sm:text-2xl">
                        <Link to={battlePath(battle)} className="stretched">
                          {battle.name}
                        </Link>
                      </h3>
                      <p className="mt-1 truncate text-xs text-fg-subtle">
                        {battle.leagueId ? (
                          <Link
                            to="/events"
                            search={{ ...EVENTS_SEARCH, league: battle.leagueId }}
                            className="over-stretched wiki"
                          >
                            {battle.leagueName ?? 'League'}
                          </Link>
                        ) : (
                          battle.leagueName ?? 'League'
                        )}
                        {' · '}
                        {battle.eventId && battle.eventName ? (
                          <Link
                            to="/events/$eventId"
                            params={{ eventId: battle.eventId }}
                            className="over-stretched wiki"
                          >
                            {battle.eventName}
                          </Link>
                        ) : (
                          battleTypeLabel(battle.type)
                        )}
                      </p>
                      {aliases.length > 0 ? (
                        <p className="mt-1 hidden truncate text-xs text-fg-muted sm:block">
                          {aliases.map((alias, i) => (
                            <span key={`${alias}-${i}`}>
                              {i > 0 ? <span className="text-fg-subtle"> vs </span> : null}
                              {ids[i] ? (
                                <Link
                                  to="/emcees/$emceeId"
                                  params={{ emceeId: ids[i] }}
                                  className="over-stretched wiki"
                                >
                                  {alias}
                                </Link>
                              ) : (
                                alias
                              )}
                            </span>
                          ))}
                        </p>
                      ) : null}
                      <p className="tnum mt-1 flex items-center gap-1.5 text-xs text-fg-muted sm:hidden">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {(battle.youtubeViews ?? 0).toLocaleString()}
                      </p>
                    </div>

                    <span className="score hidden items-center gap-1.5 text-xl text-fg-muted sm:flex">
                      <Eye className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                      {(battle.youtubeViews ?? 0).toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </Band>

        {rosterHits.length > 0 ? (
          <Band
            title="The roster"
            kicker={
              stats?.emcees
                ? `${stats.emcees.toLocaleString()} emcees on file`
                : undefined
            }
            action={<BandLink to="/emcees">All emcees</BandLink>}
          >
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6 xl:grid-cols-8">
              {rosterHits.map((emcee) => (
                <li key={emcee._id} className="tile">
                  <div className="tile-art aspect-[4/5]">
                    <img
                      src={emcee.imageSource as string}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h3 className="truncate border-t border-line px-2 py-2 font-display text-sm font-bold uppercase leading-none text-fg sm:text-base">
                    <Link to={emceePath(emcee)} className="stretched">
                      {emcee.alias}
                    </Link>
                  </h3>
                </li>
              ))}
            </ul>
          </Band>
        ) : null}

        {/* ═══ 7 · MOST REFERENCED ════════════════════════════════════════
            Hidden for now. Unlike section 10 this one runs on REAL data
            (referenceLeaderboards). To restore: un-comment this block, the
            `Quote` import, the useReferenceLeaderboards import, and the two
            `leaderboards` / `referencedEmcees` lines, all marked "section 7".

        {referencedEmcees.length > 0 ? (
          <Band
            title="Most referenced"
            kicker="Named in other emcees' bars"
            action={<BandLink to="/stats">Full leaderboards</BandLink>}
          >
            <ol className="grid grid-cols-1 gap-px border-x border-b border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {referencedEmcees.map((entry) => (
                <li
                  key={`${entry.rank}-${entry.label}`}
                  className="relative flex items-center gap-3 bg-surface p-4 transition-colors hover:bg-surface-2"
                >
                  <span className="tnum flex h-8 w-8 shrink-0 items-center justify-center bg-accent-soft text-sm font-bold text-accent">
                    {entry.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg text-fg">
                      {entry.emceeSlug ? (
                        <Link
                          to="/emcees/$emceeId"
                          params={{ emceeId: entry.emceeSlug }}
                          className="after:absolute after:inset-0 after:content-['']"
                        >
                          {entry.label}
                        </Link>
                      ) : (
                        entry.label
                      )}
                    </p>
                    {entry.subtitle ? (
                      <p className="truncate text-xs text-fg-muted">
                        {entry.subtitle}
                      </p>
                    ) : null}
                  </div>
                  <span className="tnum flex shrink-0 items-center gap-1.5 text-2xs uppercase tracking-label text-accent-2">
                    <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                    {entry.referenceCount}
                  </span>
                </li>
              ))}
            </ol>
          </Band>
        ) : null}
        */}

        <Band
          title="Latest events"
          kicker="Newest cards first"
          action={<BandLink to="/events">All events</BandLink>}
        >
          {isEventsLoading ? (
            <LoadingGrid items={3} />
          ) : (
            <ul className="rows border-b border-line">
              {(latestEvents?.hits ?? []).slice(0, 6).map((event) => (
                <li
                  key={event._id}
                  className="fixture grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[7rem_8rem_minmax(0,1fr)]"
                >
                  <span className="tnum hidden text-xs uppercase text-fg-muted sm:block">
                    {formatIsoDate(event.date)}
                  </span>
                  <div className="relative aspect-video w-full overflow-hidden bg-bg-inset bg-[image:var(--hatch)]">
                    {event.imageSource ? (
                      <img
                        src={event.imageSource}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-bold uppercase leading-tight text-fg sm:text-2xl">
                      <Link to={eventPath(event)} className="stretched">
                        {event.name}
                      </Link>
                    </h3>
                    <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 text-xs text-fg-subtle">
                      <span className="tnum inline-flex items-center gap-1.5 sm:hidden">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatIsoDate(event.date)}
                      </span>
                      {event.leagueName ? (
                        event.leagueId ? (
                          <Link
                            to="/events"
                            search={{ ...EVENTS_SEARCH, league: event.leagueId }}
                            className="over-stretched wiki truncate"
                          >
                            {event.leagueName}
                          </Link>
                        ) : (
                          <span className="truncate">{event.leagueName}</span>
                        )
                      ) : null}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Band>

        {venueList.length > 0 ? (
          <Band
            title="Where it went down"
            kicker={`${venueList.length} venues on file`}
            action={<BandLink to="/locations">All venues</BandLink>}
          >
            <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
              {venueList.slice(0, 8).map((venue) => (
                <li key={venue._id} className="tile">
                  <div className="tile-art aspect-[16/10]">
                    {venue.imageSource ? (
                      <img
                        src={venue.imageSource}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center">
                        <MapPin className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div className="border-t border-line p-3">
                    <h3 className="truncate font-display text-base font-bold uppercase leading-tight text-fg sm:text-lg">
                      <Link to={locationPath(venue)} className="stretched">
                        {venue.name}
                      </Link>
                    </h3>
                    {venue.province ? (
                      <p className="mt-1 truncate text-xs text-fg-subtle">{venue.province}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </Band>
        ) : null}

        {/* ═══ 10 · TWO-UP: CONTRIBUTORS + SUPPORT ════════════════════════
            Hidden for now. Both halves are still driven by the placeholder
            arrays in src/data.ts (TOP_CONTRIBUTORS, KOFI_DONORS) rather than
            by the API, so the names and amounts on screen are not real.
            To restore: un-comment this block plus the four imports marked
            "section 10" at the top of the file.

        <div className="grid gap-10 pt-14 lg:grid-cols-2">
          <section className="min-w-0">
            <div className="section-head">
              <h2>Top contributors</h2>
              <span className="label text-fg-subtle">By approved corrections</span>
            </div>

            <ol className="rows border-b border-line">
              {TOP_CONTRIBUTORS.map((contributor) => (
                <li key={contributor.id} className="flex items-center gap-3 py-3">
                  <span
                    className={`tnum flex h-7 w-7 shrink-0 items-center justify-center text-2xs font-bold ${
                      contributor.rank === 1
                        ? 'bg-accent text-accent-fg'
                        : 'border border-line text-fg-muted'
                    }`}
                  >
                    {contributor.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-fg">
                      {contributor.name}
                    </p>
                    <p className="tnum text-2xs text-fg-subtle">
                      {contributor.helpfulFeedback} upvotes
                    </p>
                  </div>
                  <span className="tnum flex shrink-0 items-center gap-1.5 text-2xs font-bold text-accent">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {contributor.correctionsApproved}
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-4 text-xs leading-normal text-fg-muted">
              Spot a wrong bar? Email us the battle and the line.
            </p>
          </section>

          <section className="min-w-0">
            <div className="section-head">
              <h2>Support the archive</h2>
            </div>
            <p className="text-sm leading-normal text-fg-muted">
              Transcription and hosting are funded by listeners. Recent supporters:
            </p>

            <ul className="rows mt-4 border-y border-line">
              {KOFI_DONORS.map((item) => (
                <li key={item.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-semibold text-fg">
                      {item.name}
                    </span>
                    <span className="tnum shrink-0 text-2xs font-bold text-accent">
                      ${item.amount.toFixed(2)}
                    </span>
                  </div>
                  {item.message ? (
                    <p className="mt-1 text-xs leading-normal text-fg-muted">
                      {item.message}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>

            <a
              href="https://ko-fi.com"
              target="_blank"
              rel="noopener noreferrer"
              className="label mt-5 inline-flex items-center gap-2 border border-accent-line bg-accent-soft px-4 py-3 text-accent transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
            >
              <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />
              Support on Ko-fi
            </a>
          </section>
        </div>
        */}
      </div>

      <section className="keep-dark mt-16 border-t-[3px] border-fg bg-bg-inset">
        <div className="shell grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <h2 className="max-w-[18ch] font-display text-display-s font-extrabold uppercase text-fg">
              Every bar in the archive is searchable
            </h2>
            <p className="mt-4 max-w-measure text-base leading-normal text-fg-muted">
              Look up a punchline, a name-drop, or a whole verse. Results link
              straight to the timestamp in the video. Press{' '}
              <kbd className="tnum border border-line-strong px-1.5 py-0.5 text-xs text-fg">⌘K</kbd>{' '}
              anywhere to search.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/battles"
              search={BATTLES_SEARCH}
              className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap bg-accent px-5 font-display text-lg font-bold uppercase tracking-[0.04em] text-accent-fg transition-colors hover:bg-accent-hover"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Browse battles
            </Link>
            <Link
              to="/emcees"
              search={EMCEES_SEARCH}
              className="inline-flex min-h-12 items-center whitespace-nowrap border border-line-strong px-5 font-display text-lg font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
            >
              Emcees
            </Link>
            <Link
              to="/events"
              search={EVENTS_SEARCH}
              className="inline-flex min-h-12 items-center whitespace-nowrap border border-line-strong px-5 font-display text-lg font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
            >
              Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
