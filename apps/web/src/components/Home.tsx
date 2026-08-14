/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from '@tanstack/react-router';
import { Coffee, ImageIcon, Play, ShieldCheck, User } from 'lucide-react';
import { KOFI_DONORS, TOP_CONTRIBUTORS } from '../data';
import { useBlogPosts } from '#/hooks/use-blog-posts';
import { useHomeBattles } from '#/hooks/use-home-battles';
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state';
import {
  formatFeaturedMonthLabel,
  homeBattleLeague,
  homeBattlePath,
  homeBattleThumbnail,
  homeEmceeAvatar,
  homeEmceeMatchup,
} from '#/services/graphql/home';
import { GraphQLError } from '#/utils/fetchGraphQL';

interface HomeProps {
  onNavigate: (path: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { data: blogPosts = [] } = useBlogPosts({ perPage: 4 });

  const {
    featured,
    recentBattles,
    isFeaturedLoading,
    isRecentLoading,
    isError: isHomeBattlesError,
    error: homeBattlesError,
  } = useHomeBattles();

  const featuredBattle = featured?.battle;
  const featuredEmcees = featuredBattle?.emcees ?? [];
  const featuredMonthLabel = featured?.monthYear
    ? formatFeaturedMonthLabel(featured.monthYear)
    : null;

  const homeBattlesErrorMessage =
    homeBattlesError instanceof GraphQLError
      ? homeBattlesError.message
      : homeBattlesError instanceof Error
        ? homeBattlesError.message
        : 'Unable to load battles';

  const featuredThumb = featuredBattle ? homeBattleThumbnail(featuredBattle) : null;

  return (
    <div className="pb-16">

      {/* ── Marquee · featured matchup ─────────────────────────────────── */}
      <section
        aria-label="Featured battle"
        className="keep-dark relative border-b border-line-strong"
      >
        {isHomeBattlesError ? (
          <div className="shell py-10">
            <ErrorState
              title="Could not load the featured battle"
              message={homeBattlesErrorMessage}
            />
          </div>
        ) : isFeaturedLoading ? (
          <div className="shell py-16" role="status" aria-live="polite">
            <span className="sr-only">Loading featured battle…</span>
            <div className="h-3 w-32 animate-pulse bg-surface-2" />
            <div className="mt-6 h-16 w-4/5 animate-pulse bg-surface-2 sm:h-24" />
            <div className="mt-4 h-16 w-3/5 animate-pulse bg-surface-2 sm:h-24" />
            <div className="mt-8 h-9 w-44 animate-pulse bg-surface-2" />
          </div>
        ) : !featuredBattle ? (
          <div className="shell py-12">
            <EmptyState
              title="No featured battle this month"
              hint="Nothing has been picked yet. Browse the full directory in the meantime."
              action={
                <Link
                  to="/battles"
                  search={{
                    q: '',
                    page: 1,
                    sort: 'highest_viewed',
                    league: '',
                    event: '',
                  }}
                  className="whitespace-nowrap border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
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
                  className="h-full w-full object-cover opacity-25"
                />
                <div className="absolute inset-0 bg-bg/70" />
              </div>
            ) : null}

            <div className="shell relative py-12 sm:py-16">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="label border border-accent-line bg-accent-soft px-2 py-1 text-accent">
                  Battle of the month
                </span>
                {featuredMonthLabel ? (
                  <span className="label text-fg-muted">{featuredMonthLabel}</span>
                ) : null}
                <span className="label text-fg-muted">
                  {homeBattleLeague(featuredBattle)}
                </span>
              </div>

              {/* Poster block — Anton is reserved for exactly this */}
              <h1 className="mt-6 font-display text-display text-fg">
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

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  to={homeBattlePath(featuredBattle)}
                  id="featured-play-btn"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-accent px-5 py-3 text-2xs font-black uppercase tracking-label text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                  Watch with transcript
                </Link>
                <Link
                  to={homeBattlePath(featuredBattle)}
                  id="featured-transcript-btn"
                  className="whitespace-nowrap border-b border-line-strong pb-1 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-accent hover:text-accent"
                >
                  Read the breakdown
                </Link>
                <span className="tnum text-2xs uppercase tracking-label text-fg-subtle">
                  {(featuredBattle.youtubeViews ?? 0).toLocaleString()} views
                </span>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ── Index ──────────────────────────────────────────────────────── */}
      <div className="shell pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">

          <div className="min-w-0 space-y-12">

            {/* Recent matchups — dense rows, not cards */}
            <section>
              <div className="section-head">
                <h2>Recent matchups</h2>
                <button
                  id="view-all-battles-btn"
                  onClick={() => onNavigate('/battles')}
                  className="whitespace-nowrap text-2xs font-bold uppercase tracking-label text-accent transition-colors hover:text-accent-hover"
                >
                  All battles
                </button>
              </div>

              {isHomeBattlesError ? (
                <ErrorState message={homeBattlesErrorMessage} />
              ) : isRecentLoading ? (
                <LoadingRows rows={6} height="h-20" />
              ) : recentBattles.length === 0 ? (
                <EmptyState
                  title="No recent battles yet"
                  hint="Battles appear here once their verses are published."
                />
              ) : (
                <ul className="rows border-y border-line">
                  {recentBattles.map((battle) => {
                    const thumb = homeBattleThumbnail(battle);
                    return (
                      <li key={battle._id}>
                        <Link
                          to={homeBattlePath(battle)}
                          className="group flex items-center gap-4 py-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
                        >
                          <div className="relative aspect-video w-24 shrink-0 overflow-hidden bg-bg-inset sm:w-32">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center">
                                <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <span className="label block text-fg-subtle">
                              {homeBattleLeague(battle)}
                            </span>
                            <h3 className="mt-1 truncate font-display text-lg text-fg transition-colors group-hover:text-accent sm:text-xl">
                              {battle.name}
                            </h3>
                            <p className="mt-1 truncate text-xs text-fg-muted">
                              {homeEmceeMatchup(battle.emcees)}
                            </p>
                          </div>

                          <span className="tnum hidden shrink-0 text-2xs uppercase tracking-label text-fg-subtle sm:block">
                            {(battle.youtubeViews ?? 0).toLocaleString()}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Journal */}
            {blogPosts.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>Journal &amp; breakdowns</h2>
                  <button
                    onClick={() => onNavigate('/blog')}
                    className="whitespace-nowrap text-2xs font-bold uppercase tracking-label text-accent transition-colors hover:text-accent-hover"
                  >
                    All posts
                  </button>
                </div>

                <ul className="rows border-y border-line">
                  {blogPosts.map((blog) => (
                    <li key={blog.slug}>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/blog/${blog.slug}`)}
                        className="group flex w-full items-center gap-4 py-3 text-left transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
                      >
                        <img
                          src={blog.image}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="hidden aspect-video w-28 shrink-0 object-cover sm:block"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="label text-accent">{blog.category}</span>
                            <span className="label text-fg-subtle">{blog.readTime}</span>
                          </div>
                          <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-fg transition-colors group-hover:text-accent">
                            {blog.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-normal text-fg-muted">
                            {blog.excerpt}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {/* ── Aside ─────────────────────────────────────────────────── */}
          <aside className="min-w-0 space-y-10">

            <section>
              <div className="section-head">
                <h2>Top contributors</h2>
              </div>
              <p className="mb-3 text-xs leading-normal text-fg-muted">
                Ranked by approved transcript corrections.
              </p>

              <ol className="rows border-y border-line">
                {TOP_CONTRIBUTORS.map((contributor) => (
                  <li
                    key={contributor.id}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <span
                      className={`tnum flex h-6 w-6 shrink-0 items-center justify-center text-2xs font-bold ${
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

              <p className="mt-3 text-xs leading-normal text-fg-muted">
                Spot a wrong bar? Open any transcript and submit a correction.
              </p>
            </section>

            <section>
              <div className="section-head">
                <h2>Support the archive</h2>
              </div>
              <p className="text-xs leading-normal text-fg-muted">
                Transcription and hosting are funded by listeners. Recent
                supporters:
              </p>

              <ul className="rows mt-3 border-y border-line">
                {KOFI_DONORS.map((item) => (
                  <li key={item.id} className="py-2.5">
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
                className="mt-4 inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-accent-line bg-accent-soft px-4 py-2.5 text-2xs font-black uppercase tracking-label text-accent transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
              >
                <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />
                Support on Ko-fi
              </a>
            </section>

            {featuredEmcees.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>In the marquee</h2>
                </div>
                <ul className="rows border-y border-line">
                  {featuredEmcees.map((emcee) => {
                    const avatar = homeEmceeAvatar(emcee);
                    return (
                      <li key={emcee._id} className="flex items-center gap-3 py-2.5">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 shrink-0 object-cover"
                          />
                        ) : (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-line">
                            <User className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                          </span>
                        )}
                        <span className="truncate font-display text-base text-fg">
                          {emcee.alias}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
