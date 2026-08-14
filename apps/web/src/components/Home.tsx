/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Calendar,
  // Coffee,        — section 10 (commented out below)
  Eye,
  ImageIcon,
  MapPin,
  Play,
  // Quote,         — section 7 (commented out below)
  Search,
  // ShieldCheck,   — section 10 (commented out below)
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

// section 10 (commented out below)
// import { KOFI_DONORS, TOP_CONTRIBUTORS } from '../data';
import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state';
import { useBattlesSearch } from '#/hooks/use-battles';
import { useBlogPosts } from '#/hooks/use-blog-posts';
import { EMCEES_PAGE_SIZE, useEmceesSearch } from '#/hooks/use-emcees';
import { useEventsSearch } from '#/hooks/use-events';
import { useHomeBattles } from '#/hooks/use-home-battles';
import { useLocations } from '#/hooks/use-locations';
// section 7 (commented out below)
// import { useReferenceLeaderboards } from '#/hooks/use-reference-leaderboards';
import { useSiteStats } from '#/hooks/use-site-stats';
import CountUp from '#/components/ui/CountUp';
import Waveform from '#/components/ui/Waveform';
import { randomPage, shuffle } from '#/lib/shuffle';
import { locationPath } from '#/services/graphql/locations';
import {
  formatFeaturedMonthLabel,
  homeBattleLeague,
  homeBattlePath,
  homeBattleThumbnail,
  homeEmceeMatchup,
} from '#/services/graphql/home';
import {
  battleFormatLabel,
  battleYoutubeThumbnail,
} from '#/services/meilisearch/battles';
import { formatEventDate } from '#/services/meilisearch/events';
import {
  battlePath,
  emceePath,
  eventPath,
} from '#/services/meilisearch/omnisearch';
import { GraphQLError } from '#/utils/fetchGraphQL';

interface HomeProps {
  onNavigate: (path: string) => void;
}

const BATTLES_SEARCH = {
  q: '',
  page: 1,
  sort: 'highest_viewed',
  league: '',
  event: '',
} as const;

const EMCEES_SEARCH = { q: '', page: 1, sort: 'alias_asc' } as const;

/** Roster wall: how many tiles to show, and how deep to fish for them.
 *  ~40% of emcees have a photo, so 60 reliably yields well over 16. */
const ROSTER_SHOWN = 16;
const ROSTER_POOL = 60;
const EVENTS_SEARCH = { q: '', page: 1, sort: 'date_desc', league: '' } as const;

/**
 * Section wrapper — one rhythm for every band on the page.
 *
 * Note the absence of `first:pt-0`. The first band sits directly beneath the
 * full-bleed stat band and its border, so it needs the same top rhythm as the
 * rest; zeroing it there was what made that heading collide with the rule.
 */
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
    <section className="reveal pt-14">
      <div className="section-head">
        <h2>{title}</h2>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          {kicker ? (
            <span className="label text-fg-subtle">{kicker}</span>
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
      className="label flex items-center gap-1.5 text-accent transition-colors hover:text-accent-hover"
    >
      {children}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}

export default function Home({ onNavigate }: HomeProps) {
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
  /* The roster wall is a showcase, not a directory — a tile with no photo is
     just a grey placeholder and there are a lot of them (only ~176 of 440
     emcees carry an image). `imageSource` isn't filterable in Meilisearch, so
     the filter has to happen client-side, which means pulling a pool large
     enough that ROSTER_SHOWN survives it. The /emcees page is unaffected: a
     directory must still list everyone. */
  const { data: roster } = useEmceesSearch({
    query: '',
    sortBy: 'alias_asc',
    page: 1,
    limit: ROSTER_POOL,
  });

  /* The ticker rotates: a random page of the roster, shuffled, per reload — so
     every emcee gets a turn rather than the same alphabetical first 24 forever.
     Randomisation must not run during SSR, hence the mounted gate; and the page
     can only be picked once we know how many emcees there are. */
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const emceeCount = stats?.emcees ?? 0;
  const [tickerPage, setTickerPage] = useState(1);

  useEffect(() => {
    if (!emceeCount) return;
    setTickerPage(randomPage(emceeCount, EMCEES_PAGE_SIZE));
  }, [emceeCount]);

  const { data: tickerRoster } = useEmceesSearch({
    query: '',
    sortBy: 'alias_asc',
    page: tickerPage,
    enabled: isMounted && emceeCount > 0,
  });
  const { data: latestEvents, isLoading: isEventsLoading } = useEventsSearch({
    query: '',
    sortBy: 'date_desc',
    page: 1,
  });
  const { data: venues } = useLocations();
  // section 7 (commented out below)
  // const { data: leaderboards } = useReferenceLeaderboards(8);
  const { data: blogPosts = [] } = useBlogPosts({ perPage: 3 });

  const featuredBattle = featured?.battle;
  const featuredEmcees = featuredBattle?.emcees ?? [];
  const featuredMonthLabel = featured?.monthYear
    ? formatFeaturedMonthLabel(featured.monthYear)
    : null;
  const featuredThumb = featuredBattle ? homeBattleThumbnail(featuredBattle) : null;

  const homeBattlesErrorMessage =
    homeBattlesError instanceof GraphQLError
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

  /* Shuffled once per data change, not per render — otherwise the names would
     reorder on every unrelated state update while you are looking at them. */
  const tickerNames = useMemo(() => {
    const names = (tickerRoster?.hits ?? []).map((e) => e.alias).filter(Boolean);
    return isMounted ? shuffle(names) : names;
  }, [tickerRoster, isMounted]);
  // section 7 (commented out below)
  // const referencedEmcees = leaderboards?.referencedEmcees?.slice(0, 6) ?? [];
  const venueList = venues?.locations ?? [];

  return (
    <div className="pb-20">

      {/* ═══ 1 · MARQUEE ══════════════════════════════════════════════════ */}
      <section
        aria-label="Featured battle"
        className="keep-dark grain relative border-b-2 border-accent"
      >
        {isHomeBattlesError ? (
          <div className="shell py-12">
            <ErrorState
              title="Could not load the featured battle"
              message={homeBattlesErrorMessage}
            />
          </div>
        ) : isFeaturedLoading ? (
          <div className="shell py-20" role="status" aria-live="polite">
            <span className="sr-only">Loading featured battle…</span>
            <div className="h-3 w-40 animate-pulse bg-surface-2" />
            <div className="mt-8 h-20 w-4/5 animate-pulse bg-surface-2 sm:h-28" />
            <div className="mt-4 h-20 w-3/5 animate-pulse bg-surface-2 sm:h-28" />
            <div className="mt-10 h-12 w-52 animate-pulse bg-surface-2" />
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
                  className="label border border-line-strong px-3 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
                >
                  All battles
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {featuredThumb ? (
              <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
                <img
                  src={featuredThumb}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-110 object-cover opacity-40 blur-[2px]"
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

            <div className="shell relative grid gap-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag bg-accent text-accent-fg">
                    Battle of the month
                  </span>
                  {featuredMonthLabel ? (
                    <span className="tag border border-line-strong text-fg-muted">
                      {featuredMonthLabel}
                    </span>
                  ) : null}
                  <span className="tag border border-line-strong text-fg-muted">
                    {homeBattleLeague(featuredBattle)}
                  </span>
                </div>

                {/* Poster block — Anton is reserved for exactly this */}
                <h1 className="mt-7 font-display text-display text-fg">
                  {featuredEmcees.length === 2 ? (
                    <>
                      <span className="block">{featuredEmcees[0].alias}</span>
                      <span className="block text-accent">vs</span>
                      <span className="block">{featuredEmcees[1].alias}</span>
                    </>
                  ) : (
                    featuredBattle.name
                  )}
                </h1>

                {/* Shape is derived from the battle id, so this matchup always
                    draws the same waveform. */}
                <Waveform
                  seed={featuredBattle._id}
                  className="waverule mt-8 max-w-lg"
                />

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <Link
                    to={homeBattlePath(featuredBattle)}
                    id="featured-play-btn"
                    className="label inline-flex shrink-0 items-center gap-2 bg-accent px-5 py-3.5 text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
                  >
                    <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                    Watch with transcript
                  </Link>
                  <Link
                    to={homeBattlePath(featuredBattle)}
                    id="featured-transcript-btn"
                    className="label border-b border-line-strong pb-1 text-fg-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    Read the breakdown
                  </Link>
                  <span className="tnum flex items-center gap-1.5 text-2xs uppercase tracking-label text-fg-subtle">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {(featuredBattle.youtubeViews ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Poster plate — the artwork, framed rather than bled */}
              {featuredThumb ? (
                <div className="relative hidden aspect-video w-full overflow-hidden border border-line-strong shadow-poster lg:block">
                  <img
                    src={featuredThumb}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
            </div>
          </>
        )}
      </section>

      {/* ═══ 2 · TICKER ═══════════════════════════════════════════════════ */}
      {tickerNames.length > 6 ? (
        <div
          className="keep-dark border-b border-line bg-bg-inset py-3"
          aria-hidden="true"
        >
          <div className="ticker">
            {[0, 1].map((track) => (
              <div key={track} className="ticker-track">
                {tickerNames.map((name, i) => (
                  <span
                    key={`${track}-${name}-${i}`}
                    className="flex shrink-0 items-center font-display text-lg text-fg-subtle"
                  >
                    {name}
                    <span className="ml-6 inline-block h-1 w-1 bg-accent" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* ═══ 3 · STAT BAND ════════════════════════════════════════════════ */}
      <section aria-label="Archive size" className="mesh border-b border-line">
        <div className="shell relative z-[1] grid grid-cols-2 gap-px py-10 sm:py-12 lg:grid-cols-4">
          {[
            { label: 'Battles', value: stats?.battles },
            { label: 'Emcees', value: stats?.emcees },
            { label: 'Events', value: stats?.events },
            { label: 'Venues', value: stats?.locations },
          ].map((stat) => (
            <div key={stat.label} className="min-w-0 px-1">
              <CountUp value={stat.value} className="stat-figure" />
              <p className="label mt-3 text-fg-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="shell">

        {/* ═══ 4 · LATEST TRANSCRIPTS ═════════════════════════════════════ */}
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
            /* Bento: the newest transcript takes a 2×2 cell, the rest sit
               small around it. One item carrying more weight than its
               neighbours is what stops this reading as a CMS listing. */
            <ul className="bento">
              {recentBattles.map((battle, index) => {
                const thumb = homeBattleThumbnail(battle);
                const isLead = index === 0;

                return (
                  <li
                    key={battle._id}
                    className={`tile reveal-up ${isLead ? 'span-2-tall' : ''}`}
                  >
                    <div
                      className={`tile-art ${isLead ? 'aspect-[16/10] lg:aspect-auto lg:flex-1' : 'aspect-video'}`}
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
                      <span className="tag absolute left-0 top-0 z-[2] bg-accent text-accent-fg">
                        {homeBattleLeague(battle)}
                      </span>
                    </div>

                    <div className="flex flex-col p-4">
                      <h3
                        className={`font-display text-fg ${isLead ? 'text-2xl sm:text-3xl' : 'text-lg'}`}
                      >
                        <Link
                          to={homeBattlePath(battle)}
                          className="after:absolute after:inset-0 after:content-['']"
                        >
                          {battle.name}
                        </Link>
                      </h3>

                      {isLead ? (
                        <Waveform
                          seed={battle._id}
                          bars={48}
                          className="waverule mt-3 h-4"
                        />
                      ) : null}

                      <p className="mt-3 truncate border-t border-line pt-3 text-xs text-fg-muted">
                        {homeEmceeMatchup(battle.emcees)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Band>

        {/* ═══ 5 · MOST WATCHED ═══════════════════════════════════════════ */}
        <Band
          title="Most watched"
          kicker="By YouTube view count"
          action={<BandLink to="/battles">All battles</BandLink>}
        >
          {isTopBattlesLoading ? (
            <LoadingGrid items={6} />
          ) : (
            /* border-b only: .section-head already closes this band at the top */
            <ol className="rows border-b border-line-strong">
              {(topBattles?.hits ?? []).slice(0, 8).map((battle, index) => {
                const thumb = battleYoutubeThumbnail(battle.youtubeId);
                return (
                  <li
                    key={battle._id}
                    className="group relative flex items-center gap-3 py-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface sm:gap-4"
                  >
                    <span className="tnum w-7 shrink-0 text-right font-display text-2xl leading-none text-fg-subtle transition-colors group-hover:text-accent sm:w-10 sm:text-3xl">
                      {index + 1}
                    </span>

                    <div className="relative aspect-video w-20 shrink-0 overflow-hidden bg-bg-inset sm:w-32">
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

                    <div className="min-w-0 flex-1">
                      <span className="label block truncate text-fg-subtle">
                        {battle.leagueName ?? 'League'} ·{' '}
                        {battleFormatLabel(battle.type)}
                      </span>
                      <h3 className="mt-1.5 truncate font-display text-lg text-fg sm:text-xl">
                        <Link
                          to={battlePath(battle)}
                          className="after:absolute after:inset-0 after:content-['']"
                        >
                          {battle.name}
                        </Link>
                      </h3>
                    </div>

                    <span className="tnum hidden shrink-0 items-center gap-1.5 text-2xs uppercase tracking-label text-fg-subtle sm:flex">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {(battle.youtubeViews ?? 0).toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </Band>

        {/* ═══ 6 · THE ROSTER ═════════════════════════════════════════════ */}
        {rosterHits.length > 0 ? (
          <Band
            title="The roster"
            /* Only the real archive total, never the tile count — rosterHits is
               capped at ROSTER_SHOWN and would read as "16 emcees on file". */
            kicker={
              stats?.emcees
                ? `${stats.emcees.toLocaleString()} emcees on file`
                : undefined
            }
            action={<BandLink to="/emcees">All emcees</BandLink>}
          >
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
              {/* Already filtered to emcees with artwork, so there is no
                  placeholder branch here by design. */}
              {rosterHits.map((emcee) => (
                <li key={emcee._id} className="tile reveal-up">
                  <div className="tile-art scrim aspect-[3/4]">
                    <img
                      src={emcee.imageSource as string}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <h3 className="on-art absolute inset-x-0 bottom-0 z-[2] p-2 font-display text-sm text-fg sm:text-base">
                      <Link
                        to={emceePath(emcee)}
                        className="after:absolute after:inset-0 after:content-['']"
                      >
                        {emcee.alias}
                      </Link>
                    </h3>
                  </div>
                </li>
              ))}
            </ul>
          </Band>
        ) : null}

        {/* ═══ 7 · MOST REFERENCED ════════════════════════════════════════
            Hidden for now. Unlike section 10 this one runs on REAL data
            (referenceLeaderboards). To restore: un-comment this block, the
            `Quote` import, the useReferenceLeaderboards import, and the two
            `leaderboards` / `referencedEmcees` lines — all marked "section 7".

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

        {/* ═══ 8 · LATEST EVENTS ══════════════════════════════════════════ */}
        <Band
          title="Latest events"
          kicker="Newest cards first"
          action={<BandLink to="/events">All events</BandLink>}
        >
          {isEventsLoading ? (
            <LoadingGrid items={3} />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {(latestEvents?.hits ?? []).slice(0, 3).map((event) => (
                <li key={event._id} className="tile reveal-up">
                  <div className="tile-art no-duo aspect-[16/9]">
                    {event.imageSource ? (
                      <img
                        src={event.imageSource}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
                      </span>
                    )}
                    {event.leagueName ? (
                      <span className="tag absolute left-0 top-0 z-[2] bg-accent text-accent-fg">
                        {event.leagueName}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display text-xl text-fg">
                      <Link
                        to={eventPath(event)}
                        className="after:absolute after:inset-0 after:content-['']"
                      >
                        {event.name}
                      </Link>
                    </h3>
                    <span className="tnum mt-auto flex items-center gap-1.5 border-t border-line pt-3 text-2xs uppercase tracking-label text-fg-subtle">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatEventDate(event.date)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Band>

        {/* ═══ 9 · VENUES ═════════════════════════════════════════════════ */}
        {venueList.length > 0 ? (
          <Band
            title="Where it went down"
            kicker={`${venueList.length} venues on file`}
            action={<BandLink to="/locations">All venues</BandLink>}
          >
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {venueList.slice(0, 4).map((venue) => (
                <li key={venue._id} className="tile reveal-up">
                  <div className="tile-art scrim aspect-[16/10]">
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
                    <div className="on-art absolute inset-x-0 bottom-0 z-[2] p-3">
                      <h3 className="font-display text-lg text-fg">
                        <Link
                          to={locationPath(venue)}
                          className="after:absolute after:inset-0 after:content-['']"
                        >
                          {venue.name}
                        </Link>
                      </h3>
                      {venue.province ? (
                        <p className="label mt-1.5 text-accent">{venue.province}</p>
                      ) : null}
                    </div>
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
              Spot a wrong bar? Open any transcript and submit a correction.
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

        {/* ═══ 11 · JOURNAL ═══════════════════════════════════════════════ */}
        {blogPosts.length > 0 ? (
          <Band
            title="Journal"
            kicker="Breakdowns and long reads"
            action={<BandLink to="/blog">All posts</BandLink>}
          >
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {blogPosts.map((blog) => (
                <li key={blog.slug} className="tile reveal-up">
                  <div className="tile-art no-duo aspect-[16/9]">
                    <img
                      src={blog.image}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="label text-accent">{blog.category}</span>
                      <span className="label text-fg-subtle">{blog.readTime}</span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-fg">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/blog/${blog.slug}`)}
                        className="text-left after:absolute after:inset-0 after:content-['']"
                      >
                        {blog.title}
                      </button>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-normal text-fg-muted">
                      {blog.excerpt}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Band>
        ) : null}
      </div>

      {/* ═══ 12 · CLOSING BAND ════════════════════════════════════════════ */}
      <section className="keep-dark mesh mt-16 border-y-2 border-accent">
        <div className="shell relative z-[1] py-14 sm:py-20">
          <p className="label text-accent">Search everything</p>
          <h2 className="mt-4 max-w-[16ch] font-display text-display-s text-fg">
            Every bar in the archive is searchable
          </h2>
          <p className="mt-5 max-w-measure text-sm leading-normal text-fg-muted">
            Look up a punchline, a name-drop, or a whole verse. Results link
            straight to the timestamp in the video.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/battles"
              search={BATTLES_SEARCH}
              className="label inline-flex items-center gap-2 bg-accent px-5 py-3.5 text-accent-fg transition-colors hover:bg-accent-hover"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Browse battles
            </Link>
            <Link
              to="/emcees"
              search={EMCEES_SEARCH}
              className="label inline-flex items-center gap-2 border border-line-strong px-5 py-3.5 text-fg transition-colors hover:border-accent hover:text-accent"
            >
              Browse emcees
            </Link>
            <Link
              to="/events"
              search={EVENTS_SEARCH}
              className="label inline-flex items-center gap-2 border border-line-strong px-5 py-3.5 text-fg transition-colors hover:border-accent hover:text-accent"
            >
              Browse events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
