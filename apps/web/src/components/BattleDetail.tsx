/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Gavel,
  ImageIcon,
  MessageSquare,
  Play,
  Send,
  Share2,
  Star,
  User,
  Users,
} from 'lucide-react';
import { BattleLyricsPanel } from '#/components/battle-lyrics/BattleLyricsPanel';
import { BattleYoutubePlayer } from '#/components/battle-lyrics/BattleYoutubePlayer';
import { BattleFacts } from '#/components/BattleFacts';
import { buildBattleFacts } from '#/lib/battle-facts';
import { useBattleDetail } from '#/hooks/use-battle-detail';
import { useYoutubePlayer } from '#/hooks/use-youtube-player';
import { useHashAnchor } from '#/hooks/use-hash-anchor';
import { useHideResults } from '#/hooks/use-hide-results';
import {
  battleEmceeGroups,
  DataError,
  findLineByAnchor,
  type BattleDetail as BattleDetailApi,
  type BattleGroupRecord,
} from '@battlerapph/data';
import type { BattleDetailViewModel } from '#/lib/battle-view';
import { EmptyState, ErrorState } from '#/components/ui/state';
import { EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params';
import type { Emcee } from '../types';

interface BattleDetailProps {
  battleId: string;
  initialTimestamp?: number;
}

const BATTLES_SEARCH = {
  q: '',
  page: 1,
  sort: 'highest_viewed',
  league: '',
  event: '',
} as const;

export default function BattleDetail({ battleId, initialTimestamp }: BattleDetailProps) {
  const { data: apiBattle, viewModel, isLoading, isError, error } = useBattleDetail(battleId);

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load battle';

  if (isLoading) {
    return (
      <div className="shell py-10" role="status" aria-live="polite">
        <span className="sr-only">Loading battle…</span>
        <div className="h-3 w-28 animate-pulse bg-surface-2" />
        <div className="mt-5 h-12 w-3/4 animate-pulse bg-surface-2 sm:h-16" />
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-video w-full animate-pulse bg-surface-2" />
          </div>
          <div className="space-y-3 lg:col-span-7">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-4 animate-pulse bg-surface-2"
                style={{ width: `${88 - ((i * 11) % 40)}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !apiBattle || !viewModel) {
    return (
      <div className="shell py-16">
        {isError ? (
          <ErrorState title="Could not load this battle" message={errorMessage} />
        ) : (
          <EmptyState
            title="Battle not found"
            hint="This battle is not in the archive, or the link is out of date."
          />
        )}
        <Link
          to="/battles"
          search={BATTLES_SEARCH}
          className="mt-5 inline-flex items-center gap-2 whitespace-nowrap border border-line-strong px-3 py-2 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All battles
        </Link>
      </div>
    );
  }

  return (
    <BattleDetailContent
      battleId={battleId}
      apiBattle={apiBattle}
      viewModel={viewModel}
      initialTimestamp={initialTimestamp}
    />
  );
}

type EmceeGroup = { emcees: Emcee[]; record: BattleGroupRecord | null };

function EmceeAvatar({ emcee }: { emcee: Emcee }) {
  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden bg-bg-inset">
      {emcee.avatar ? (
        <img
          src={emcee.avatar}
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
  );
}

function GroupRecord({ record }: { record: BattleGroupRecord | null }) {
  if (!record) return null;
  return (
    <p className="tnum text-2xs uppercase tracking-label text-fg-subtle">
      {record.label} {record.wins}–{record.losses}
    </p>
  );
}

function CornerCard({ group, align }: { group?: EmceeGroup; align: 'left' | 'right' }) {
  if (!group) return <div />;
  const alignClass = align === 'right' ? 'sm:items-end sm:text-right' : '';
  return (
    <div className={`flex min-w-0 flex-col gap-4 ${alignClass}`}>
      {group.emcees.map((emcee) => (
        <div key={emcee.id} className={`flex min-w-0 flex-col gap-2 ${alignClass}`}>
          <EmceeAvatar emcee={emcee} />
          <Link
            to="/emcees/$emceeId"
            params={{ emceeId: emcee.slug ?? emcee.id }}
            className="truncate font-display text-xl text-fg transition-colors hover:text-accent"
          >
            {emcee.name}
          </Link>
          {group.emcees.length === 1 ? <GroupRecord record={group.record} /> : null}
          {emcee.bio ? (
            <p className="line-clamp-3 max-w-[28ch] text-xs leading-normal text-fg-muted">
              {emcee.bio}
            </p>
          ) : null}
        </div>
      ))}
      {group.emcees.length > 1 ? <GroupRecord record={group.record} /> : null}
    </div>
  );
}

function RevealResults({ onReveal }: { onReveal: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-accent bg-accent-soft px-4 py-3">
      <p className="flex items-center gap-2 text-sm text-fg">
        <EyeOff className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        Results are hidden.
      </p>
      <button
        type="button"
        onClick={onReveal}
        className="inline-flex items-center gap-1.5 whitespace-nowrap border border-accent-line px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-accent transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
      >
        <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Reveal results
      </button>
    </div>
  );
}

function BattlePartsNav({ battle }: { battle: BattleDetailApi }) {
  const parts = battle.parts ?? [];
  if (parts.length < 2) return null;
  return (
    <nav aria-label="Battle parts" className="mt-4 flex flex-wrap items-center gap-2">
      <span className="label text-fg-subtle">Uploaded in {parts.length} parts</span>
      {parts.map((part) => {
        const current = part._id === battle._id;
        const label = `Part ${part.partNumber}`;
        return current ? (
          <span
            key={part._id}
            aria-current="page"
            className="border border-accent bg-accent-soft px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-accent"
          >
            {label}
          </span>
        ) : (
          <Link
            key={part._id}
            to="/battles/$battleId"
            params={{ battleId: part.slug || part._id }}
            className="border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-accent hover:text-accent"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function EmceeNameLink({ emcee }: { emcee: Emcee }) {
  return (
    <Link
      to="/emcees/$emceeId"
      params={{ emceeId: emcee.slug ?? emcee.id }}
      className="transition-colors hover:text-accent"
    >
      {emcee.name}
    </Link>
  );
}

function BattleDetailContent({
  battleId,
  apiBattle,
  viewModel,
  initialTimestamp,
}: {
  battleId: string;
  apiBattle: BattleDetailApi;
  viewModel: BattleDetailViewModel;
  initialTimestamp?: number;
}) {
  const { battle, emcees, judging, plainVerseHtml, relatedBattles, lyricsData } =
    viewModel;

  const youtubePlayer = useYoutubePlayer(battle.videoId, initialTimestamp);
  const factSections = useMemo(() => buildBattleFacts(apiBattle), [apiBattle]);
  const hashAnchor = useHashAnchor();
  const anchoredLine = lyricsData
    ? findLineByAnchor(lyricsData.video.lines, hashAnchor)
    : null;
  const seekedToAnchorRef = useRef(false);

  useEffect(() => {
    if (seekedToAnchorRef.current) return;
    if (!anchoredLine || !youtubePlayer.isReady) return;
    seekedToAnchorRef.current = true;
    youtubePlayer.seekTo(anchoredLine.timestamp);
  }, [anchoredLine, youtubePlayer.isReady, youtubePlayer.seekTo]);

  const emcee1 = emcees[0];
  const emcee2 = emcees[1];

  const transcriptTitle =
    emcee1 && emcee2
      ? `${emcee1.name} vs ${emcee2.name} lyrics`
      : `${battle.title} lyrics`;

  const emceeLookup = useMemo(() => {
    const map = new Map<string, Emcee>();
    for (const emcee of emcees) map.set(emcee.id, emcee);
    return map;
  }, [emcees]);

  const getSpeaker = (speakerId: string) => emceeLookup.get(speakerId);

  const emceeGroups = useMemo<EmceeGroup[]>(
    () =>
      battleEmceeGroups(apiBattle).map((group) => ({
        record: group.record,
        emcees: group.emcees.flatMap((emcee) => emceeLookup.get(emcee._id) ?? []),
      })),
    [apiBattle, emceeLookup],
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToastNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const [activeVerdictTab, setActiveVerdictTab] = useState<'community' | 'official'>('community');
  const { hideResults } = useHideResults();
  const [revealedBattleId, setRevealedBattleId] = useState<string | null>(null);
  const resultsHidden = hideResults && revealedBattleId !== battleId;
  const [userVotedFor, setUserVotedFor] = useState<string | null>(null);
  const [communityVotes, setCommunityVotes] = useState({ emcee1: 0, emcee2: 0 });

  const [roundWinners, setRoundWinners] = useState<{ [roundNum: number]: string }>({
    1: '',
    2: '',
    3: ''
  });
  const [roundNotes, setRoundNotes] = useState<{ [roundNum: number]: string }>({
    1: '',
    2: '',
    3: ''
  });

  const [reviews, setReviews] = useState<Array<{
    id: string;
    author: string;
    rating: number;
    text: string;
    createdAt: string;
  }>>([]);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    setUserVotedFor(null);
    setRoundWinners({ 1: '', 2: '', 3: '' });
    setRoundNotes({ 1: '', 2: '', 3: '' });
    setCommunityVotes({ emcee1: 0, emcee2: 0 });
  }, [battleId, emcee1?.id, emcee2?.id]);

  const scorecardRounds =
    battle.rounds.length > 0
      ? battle.rounds.map((r) => r.number)
      : [1, 2, 3];

  const totalVotes = communityVotes.emcee1 + communityVotes.emcee2;
  const share1 = totalVotes ? Math.round((communityVotes.emcee1 / totalVotes) * 100) : 0;
  const share2 = totalVotes ? Math.round((communityVotes.emcee2 / totalVotes) * 100) : 0;

  const tabClass = (active: boolean) =>
    `flex items-center gap-2 whitespace-nowrap border-b-2 px-3 pb-2.5 text-2xs font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out ${
      active
        ? 'border-accent text-fg'
        : 'border-transparent text-fg-muted hover:text-fg'
    }`;

  return (
    <div className="pb-16">

      <header className="border-b border-line-strong bg-bg-inset">
        <div className="shell py-6 sm:py-8">
          <Link
            id="back-to-battles"
            to="/battles"
            search={BATTLES_SEARCH}
            activeOptions={{ exact: true }}
            className="label inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All battles
          </Link>

          <p className="label mt-5 text-fg-subtle">
            {battle.leagueId ? (
              <Link
                to="/events"
                search={{ ...EVENTS_SEARCH_DEFAULTS, league: battle.leagueId }}
                className="transition-colors hover:text-accent"
              >
                {battle.league}
              </Link>
            ) : (
              battle.league
            )}{' '}
            ·{' '}
            <Link
              to="/events/$eventId"
              params={{ eventId: battle.eventHandle }}
              className="transition-colors hover:text-accent"
            >
              {battle.eventName}
            </Link>{' '}
            · {battle.date}
          </p>

          <h1 className="mt-3 font-display text-display-s text-fg">
            {emcee1 && emcee2 ? (
              <>
                <EmceeNameLink emcee={emcee1} />{' '}
                <span className="text-accent">vs</span>{' '}
                <EmceeNameLink emcee={emcee2} />
              </>
            ) : (
              battle.title
            )}
          </h1>

          <BattlePartsNav battle={apiBattle} />

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {lyricsData && battle.videoId ? (
              <Link
                to="/battles/$battleId/watch"
                params={{ battleId }}
                search={
                  initialTimestamp !== undefined && !Number.isNaN(initialTimestamp)
                    ? { t: initialTimestamp }
                    : {}
                }
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-accent px-4 py-2.5 text-2xs font-black uppercase tracking-label text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
              >
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                Watch mode
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                showToastNotification('Link copied to clipboard');
              }}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-line-strong px-4 py-2.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-accent hover:text-accent"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Copy link
            </button>
          </div>
        </div>
      </header>

      <div className="shell pt-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">

          <div className="min-w-0 space-y-10 lg:col-span-5">

            {battle.videoId ? (
              <BattleYoutubePlayer
                player={{
                  containerId: youtubePlayer.containerId,
                  isReady: youtubePlayer.isReady,
                }}
              />
            ) : (
              <EmptyState
                title="No video linked"
                hint="This battle has a transcript but no YouTube video attached yet."
              />
            )}

            <BattleFacts
              sections={factSections}
              resultsHidden={resultsHidden}
              onReveal={() => setRevealedBattleId(battleId)}
            />

            {emceeGroups.length === 2 ? (
              <section>
                <div className="section-head">
                  <h2>Head to head</h2>
                </div>
                <div className="grid grid-cols-1 items-start gap-6 border-y border-line py-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                  <CornerCard group={emceeGroups[0]} align="left" />
                  <span className="label hidden self-center border border-accent-line bg-accent-soft px-2 py-1 text-accent sm:block">
                    vs
                  </span>
                  <CornerCard group={emceeGroups[1]} align="right" />
                </div>
              </section>
            ) : emceeGroups.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>Emcees</h2>
                </div>
                <div className="grid grid-cols-1 items-start gap-6 border-y border-line py-5 sm:grid-cols-2">
                  {emceeGroups.map((group) => (
                    <CornerCard key={group.emcees[0]?.id} group={group} align="left" />
                  ))}
                </div>
              </section>
            ) : null}

            <section>
              <div className="mb-4 flex overflow-x-auto border-b border-line-strong">
                <button
                  type="button"
                  onClick={() => setActiveVerdictTab('community')}
                  className={tabClass(activeVerdictTab === 'community')}
                >
                  <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Community
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVerdictTab('official')}
                  className={tabClass(activeVerdictTab === 'official')}
                >
                  <Gavel className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Judges ({judging?.length ?? 0})
                </button>
              </div>

              {activeVerdictTab === 'community' ? (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 gap-px bg-line">
                    {[
                      { emcee: emcee1, votes: communityVotes.emcee1, share: share1, key: 'emcee1' as const },
                      { emcee: emcee2, votes: communityVotes.emcee2, share: share2, key: 'emcee2' as const },
                    ].map(({ emcee, votes, share, key }) => {
                      const isVoted = userVotedFor === emcee?.id;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            if (!emcee || userVotedFor === emcee.id) return;
                            setUserVotedFor(emcee.id);
                            setCommunityVotes((prev) => ({ ...prev, [key]: prev[key] + 1 }));
                            showToastNotification(`Voted for ${emcee.name}`);
                          }}
                          aria-pressed={isVoted}
                          className={`relative min-w-0 px-4 py-5 text-left transition-colors duration-[--dur-fast] ease-out ${
                            isVoted ? 'bg-accent-soft' : 'bg-bg hover:bg-surface'
                          }`}
                        >
                          {isVoted ? (
                            <span className="absolute right-3 top-3 flex items-center gap-1 whitespace-nowrap text-2xs font-bold uppercase tracking-label text-accent">
                              <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                              Yours
                            </span>
                          ) : null}
                          <p className="label truncate text-fg-muted">{emcee?.name ?? '-'}</p>
                          {resultsHidden ? (
                            <p className="mt-2 text-3xl font-bold text-fg-subtle" aria-label="Hidden">
                              ••
                            </p>
                          ) : (
                            <>
                              <p className="tnum mt-2 text-3xl font-bold text-fg">{share}%</p>
                              <p className="tnum mt-1 text-2xs text-fg-subtle">
                                {votes.toLocaleString()} votes
                              </p>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {resultsHidden ? (
                    <RevealResults onReveal={() => setRevealedBattleId(battleId)} />
                  ) : (
                    <div
                      className="h-1.5 w-full overflow-hidden bg-surface-3"
                      role="img"
                      aria-label={`Vote split: ${share1}% to ${share2}%`}
                    >
                      <div
                        className="h-full bg-accent transition-[width] duration-[--dur-slow] ease-out"
                        style={{ width: `${totalVotes ? share1 : 50}%` }}
                      />
                    </div>
                  )}

                  <p className="text-xs leading-normal text-fg-subtle">
                    Voting is not yet connected to an account, so your pick is kept on
                    this device only and resets when you reload.
                  </p>
                </div>
              ) : judging && judging.length > 0 ? (
                <div className="animate-in fade-in duration-200">
                  <ul className="rows border-y border-line">
                    {judging.map((entry, index) => {
                      const votedNames = entry.votedFor
                        .map((id) => getSpeaker(id)?.name)
                        .filter(Boolean)
                        .join(', ');

                      return (
                        <li key={`${entry.judge.id}-${index}`} className="py-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="min-w-0 truncate text-sm font-semibold text-fg">
                              <span className="tnum text-fg-subtle">
                                {String(index + 1).padStart(2, '0')}
                              </span>{' '}
                              {entry.judge.alias}
                            </span>
                            {votedNames && !resultsHidden ? (
                              <span className="shrink-0 whitespace-nowrap border border-accent-line bg-accent-soft px-2 py-0.5 text-2xs font-bold uppercase tracking-label text-accent">
                                {votedNames}
                              </span>
                            ) : null}
                          </div>
                          {entry.content && !resultsHidden ? (
                            <p className="mt-2 border-l-2 border-line pl-3 text-sm leading-normal text-fg-muted">
                              {entry.content}
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                  {resultsHidden ? (
                    <div className="mt-4">
                      <RevealResults onReveal={() => setRevealedBattleId(battleId)} />
                    </div>
                  ) : null}
                </div>
              ) : (
                <EmptyState
                  title="No official decision recorded"
                  hint="Judge scorecards appear here once they are added to the archive."
                />
              )}

              <div className="mt-8">
                <div className="section-head">
                  <h3>Your scorecard</h3>
                  <span className="label text-fg-subtle">This device only</span>
                </div>

                <div className="rows border-y border-line">
                  {scorecardRounds.map((roundNum) => (
                    <div key={roundNum} className="space-y-2.5 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="label text-fg-subtle">Round {roundNum}</span>
                        <div className="flex shrink-0 border border-line">
                          {[emcee1, emcee2].map((corner, i) =>
                            corner ? (
                              <button
                                key={corner.id}
                                type="button"
                                onClick={() =>
                                  setRoundWinners((prev) => ({ ...prev, [roundNum]: corner.id }))
                                }
                                aria-pressed={roundWinners[roundNum] === corner.id}
                                className={`max-w-[9rem] truncate whitespace-nowrap px-2.5 py-1 text-2xs font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out ${
                                  i === 1 ? 'border-l border-line' : ''
                                } ${
                                  roundWinners[roundNum] === corner.id
                                    ? 'bg-accent text-accent-fg'
                                    : 'text-fg-muted hover:text-fg'
                                }`}
                              >
                                {corner.name}
                              </button>
                            ) : null,
                          )}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={roundNotes[roundNum]}
                        onChange={(e) =>
                          setRoundNotes((prev) => ({ ...prev, [roundNum]: e.target.value }))
                        }
                        aria-label={`Notes for round ${roundNum}`}
                        placeholder="Notes: rebuttals, flow, punches…"
                        className="w-full border border-line bg-surface px-2.5 py-2 text-sm text-fg outline-none transition-colors focus:border-line-strong"
                      />
                    </div>
                  ))}
                </div>

                <p className="mt-4 border-l-2 border-accent bg-accent-soft px-4 py-3 text-sm font-semibold text-fg">
                  {(() => {
                    const e1Wins = Object.values(roundWinners).filter((id) => id === emcee1?.id).length;
                    const e2Wins = Object.values(roundWinners).filter((id) => id === emcee2?.id).length;
                    if (emcee1 && emcee2) {
                      return e1Wins >= e2Wins
                        ? `${emcee1.name} takes it ${e1Wins}–${e2Wins} on your card`
                        : `${emcee2.name} takes it ${e2Wins}–${e1Wins} on your card`;
                    }
                    return 'Score the rounds to see your verdict';
                  })()}
                </p>
              </div>
            </section>

            <section>
              <div className="section-head">
                <h2>Reviews</h2>
                <span className="tnum text-2xs uppercase tracking-label text-fg-subtle">
                  {reviews.length}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reviewText.trim()) return;
                  const newReview = {
                    id: Date.now().toString(),
                    author: reviewAuthor.trim() || 'Anonymous',
                    rating: reviewRating,
                    text: reviewText.trim(),
                    createdAt: new Date().toLocaleString()
                  };
                  setReviews([newReview, ...reviews]);
                  setReviewAuthor('');
                  setReviewRating(5);
                  setReviewText('');
                  showToastNotification('Review added on this device');
                }}
                className="space-y-4 border border-line bg-surface p-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="review-author" className="label block text-fg-subtle">
                      Name or alias
                    </label>
                    <input
                      id="review-author"
                      type="text"
                      placeholder="Optional"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      className="mt-2 w-full border border-line bg-bg px-2.5 py-2 text-sm text-fg outline-none transition-colors focus:border-line-strong"
                    />
                  </div>

                  <div>
                    <span className="label block text-fg-subtle">Rating</span>
                    <div className="mt-2 flex gap-1" role="group" aria-label="Rating out of 5">
                      {[1, 2, 3, 4, 5].map((starNum) => (
                        <button
                          type="button"
                          key={starNum}
                          onClick={() => setReviewRating(starNum)}
                          aria-label={`${starNum} star${starNum === 1 ? '' : 's'}`}
                          aria-pressed={starNum === reviewRating}
                          className="p-1 transition-transform duration-[--dur-fast] ease-out hover:scale-110"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              starNum <= reviewRating
                                ? 'fill-accent text-accent'
                                : 'text-fg-subtle'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="review-text" className="label block text-fg-subtle">
                    Your read on the battle
                  </label>
                  <textarea
                    id="review-text"
                    required
                    rows={3}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Which bars landed, who took which round, and why…"
                    className="mt-2 w-full resize-none border border-line bg-bg px-2.5 py-2 text-sm leading-normal text-fg outline-none transition-colors focus:border-line-strong"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-2xs text-fg-subtle">
                    Not submitted to the archive yet. Kept on this device.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-accent px-3 py-2 text-2xs font-black uppercase tracking-label text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
                  >
                    <Send className="h-3 w-3 shrink-0" aria-hidden="true" />
                    Post review
                  </button>
                </div>
              </form>

              {reviews.length === 0 ? (
                <p className="mt-5 border-y border-line py-4 text-sm text-fg-subtle">
                  No reviews yet. Be the first to break this one down.
                </p>
              ) : null}

              <ul className={`rows mt-5 border-y border-line ${reviews.length === 0 ? 'hidden' : ''}`}>
                {reviews.map((r) => (
                  <li key={r.id} className="py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="min-w-0 truncate text-sm font-semibold text-fg">
                        {r.author}
                      </span>
                      <span className="flex shrink-0 gap-0.5" aria-label={`${r.rating} out of 5`}>
                        {[1, 2, 3, 4, 5].map((stIndex) => (
                          <Star
                            key={stIndex}
                            className={`h-3 w-3 ${
                              stIndex <= r.rating ? 'fill-accent text-accent' : 'text-fg-subtle'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    </div>
                    <p className="tnum mt-0.5 text-2xs text-fg-subtle">{r.createdAt}</p>
                    <p className="mt-2 text-sm leading-normal text-fg-muted">{r.text}</p>
                  </li>
                ))}
              </ul>
            </section>

            {relatedBattles.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>
                    <Link
                      to="/events/$eventId"
                      params={{ eventId: battle.eventHandle }}
                      className="transition-colors hover:text-accent"
                    >
                      More from {battle.eventName}
                    </Link>
                  </h2>
                </div>
                <ul className="rows border-y border-line">
                  {relatedBattles.map((rb) => (
                    <li key={rb.id}>
                      <Link
                        to="/battles/$battleId"
                        params={{ battleId: rb.id }}
                        className="group flex items-center gap-3 py-2.5 transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
                      >
                        <div className="aspect-video w-20 shrink-0 overflow-hidden bg-bg-inset">
                          {rb.thumbnail ? (
                            <img
                              src={rb.thumbnail}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center">
                              <ImageIcon className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <span className="min-w-0 truncate text-sm text-fg transition-colors group-hover:text-accent">
                          {rb.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div className="min-w-0 lg:col-span-7">
            {lyricsData ? (
              <BattleLyricsPanel
                lyricsData={lyricsData}
                plainVerseHtml={plainVerseHtml}
                title={transcriptTitle}
                activeAnchor={hashAnchor}
                onSeek={youtubePlayer.seekTo}
              />
            ) : plainVerseHtml ? (
              <BattleLyricsPanel
                lyricsData={{
                  youtubeId: battle.videoId,
                  video: { title: battle.title, artists: [], lines: [], verseGroups: [] },
                }}
                plainVerseHtml={plainVerseHtml}
                title={transcriptTitle}
              />
            ) : (
              <EmptyState
                title="No transcript yet"
                hint="This battle has not been transcribed. Contributions are welcome. Open a battle with a transcript to see how annotations work."
              />
            )}
          </div>
        </div>
      </div>

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 border border-accent-line bg-surface px-4 py-3 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <MessageSquare className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <p className="text-sm text-fg">{toastMessage}</p>
        </div>
      ) : null}
    </div>
  );
}
