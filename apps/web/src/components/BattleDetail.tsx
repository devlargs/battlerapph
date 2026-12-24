/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import {
  AlignLeft,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Gavel,
  ImageIcon,
  MessageSquare,
  PenLine,
  Play,
  Send,
  Share2,
  Star,
  User,
  Users,
} from 'lucide-react';
import { BATTLES_SEARCH_DEFAULTS } from '#/lib/list-search-params';
import { BattleLyricsPanel } from '#/components/battle-lyrics/BattleLyricsPanel';
import { BattleYoutubePlayer } from '#/components/battle-lyrics/BattleYoutubePlayer';
import { BattleFacts } from '#/components/BattleFacts';
import { battleFactChoices, buildBattleFacts } from '#/lib/battle-facts';
import { useBattleDetail } from '#/hooks/use-battle-detail';
import { useYoutubePlayer } from '#/hooks/use-youtube-player';
import { useHashAnchor } from '#/hooks/use-hash-anchor';
import { useHideResults } from '#/hooks/use-hide-results';
import {
  battleEmceeGroups,
  DataError,
  findLineByAnchor,
  matchupLineup,
  type BattleDetail as BattleDetailApi,
  type BattleGroupRecord,
} from '@battlerapph/data';
import type { BattleDetailViewModel } from '#/lib/battle-view';
import { EmptyState, ErrorState } from '#/components/ui/state';
import { SuggestMatchupCorrectionDialog } from '#/components/battle/SuggestMatchupCorrectionDialog';
import { SuggestFactsCorrectionDialog } from '#/components/battle/SuggestFactsCorrectionDialog';
import { BattleBreadcrumb } from '#/components/battle/BattleBreadcrumb';
import { EmceeOtherBattles } from '#/components/battle/EmceeOtherBattles';
import type { Emcee } from '../types';
import LeagueLink from '#/components/ui/LeagueLink'
import { EventDate } from '#/components/ui/EventDate'
import { Img } from '#/components/ui/Img'

interface BattleDetailProps {
  battleId: string;
  initialTimestamp?: number;
}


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
          search={BATTLES_SEARCH_DEFAULTS}
          className="mt-5 inline-flex min-h-11 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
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

const CORNER_BAR = ['bg-mc-1', 'bg-mc-2', 'bg-mc-3'] as const;

const SECTION_ACTION_CLASS =
  'whitespace-nowrap font-display text-base font-semibold uppercase tracking-[0.04em] text-fg-muted underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:text-fg hover:decoration-accent';

function SuggestCorrectionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${SECTION_ACTION_CLASS} inline-flex min-h-11 items-center gap-2 sm:min-h-0`}
    >
      <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
      Suggest a correction
    </button>
  );
}

const STRAP_LINK_CLASS =
  'inline-flex min-h-8 items-center whitespace-nowrap border border-line-strong px-2.5 py-1 font-display text-sm font-semibold uppercase leading-none tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse';

const OUTLINE_BUTTON_CLASS =
  'inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse';

const ACCENT_BUTTON_CLASS =
  'inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap bg-accent px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover';

function emceeParams(emcee: Emcee) {
  return { emceeId: emcee.slug ?? emcee.id };
}

function winRate(record: BattleGroupRecord) {
  const total = record.wins + record.losses;
  if (!total) return null;
  return Math.round((record.wins / total) * 100);
}

function EmceeAvatar({ emcee, eager }: { emcee: Emcee; eager: boolean }) {
  return (
    <div className="h-16 w-16 shrink-0 overflow-hidden bg-bg-inset bg-[image:var(--hatch)]">
      {emcee.avatar ? (
        <Img src={emcee.avatar} alt={emcee.name} width={64} height={64} eager={eager} className="h-full w-full object-cover" />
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
  const rate = winRate(record);
  return (
    <div className="flex items-end gap-3">
      <p className="score text-3xl text-fg">
        <span className="sr-only">{record.label} </span>
        {record.wins}–{record.losses}
      </p>
      <p className="flex flex-col gap-1.5 pb-1">
        <span className="label">{record.label}</span>
        {rate !== null ? (
          <span className="text-sm leading-none text-fg-muted tabular-nums">{rate}% win rate</span>
        ) : null}
      </p>
    </div>
  );
}

function CornerCard({ group, corner }: { group?: EmceeGroup; corner: number }) {
  if (!group) return <div />;
  const bar = CORNER_BAR[corner] ?? CORNER_BAR[0];
  return (
    <div className="relative flex min-w-0 flex-col gap-4 border border-line bg-surface p-4 pt-5">
      <span className={`absolute inset-x-0 top-0 h-[3px] ${bar}`} aria-hidden="true" />
      {group.emcees.map((emcee, index) => (
        <div key={emcee.id} className="flex min-w-0 items-start gap-3">
          <EmceeAvatar emcee={emcee} eager={corner === 0 && index === 0} />
          <div className="min-w-0 flex-1">
            <Link
              to="/emcees/$emceeId"
              params={emceeParams(emcee)}
              className="wiki block truncate font-display text-2xl font-bold uppercase leading-tight text-fg"
            >
              {emcee.name}
            </Link>
            {emcee.bio ? (
              <p className="mt-1 line-clamp-3 text-sm leading-normal text-fg-muted">
                {emcee.bio}
              </p>
            ) : null}
          </div>
        </div>
      ))}
      <div className="mt-auto border-t border-line pt-3">
        <GroupRecord record={group.record} />
      </div>
    </div>
  );
}

function RevealResults({ onReveal }: { onReveal: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface bg-[image:var(--hatch)] px-4 py-3">
      <p className="flex items-center gap-2 text-sm text-fg">
        <EyeOff className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
        Results are hidden.
      </p>
      <button type="button" onClick={onReveal} className={OUTLINE_BUTTON_CLASS}>
        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        Reveal results
      </button>
    </div>
  );
}

function BattlePartsNav({ battle }: { battle: BattleDetailApi }) {
  const parts = battle.parts ?? [];
  if (parts.length < 2) return null;
  return (
    <nav aria-label="Battle parts" className="mt-5 flex flex-wrap items-center gap-2">
      <span className="label text-fg-subtle">Uploaded in {parts.length} parts</span>
      {parts.map((part) => {
        const current = part._id === battle._id;
        const label = `Part ${part.partNumber}`;
        return current ? (
          <span key={part._id} aria-current="page" className="strap min-h-8">
            {label}
          </span>
        ) : (
          <Link
            key={part._id}
            to="/battles/$battleId"
            params={{ battleId: part.slug || part._id }}
            className={STRAP_LINK_CLASS}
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
      params={emceeParams(emcee)}
      className="underline decoration-transparent decoration-[3px] underline-offset-[0.12em] transition-colors hover:decoration-accent"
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
  const { battle, emcees, judging, plainVerseHtml, relatedBattles, emceeBattles, lyricsData } =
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
  const isOneOnOne = emcees.length === 2;

  const transcriptTitle =
    isOneOnOne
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

  const [isCorrectingMatchup, setIsCorrectingMatchup] = useState(false);
  const [isCorrectingFacts, setIsCorrectingFacts] = useState(false);
  const lineup = useMemo(
    () => matchupLineup(emceeGroups.map((group) => group.emcees.map((emcee) => emcee.name))),
    [emceeGroups],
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
    setCommunityVotes({ emcee1: 0, emcee2: 0 });
  }, [battleId, emcee1?.id, emcee2?.id]);

  const totalVotes = communityVotes.emcee1 + communityVotes.emcee2;
  const share1 = totalVotes ? Math.round((communityVotes.emcee1 / totalVotes) * 100) : 0;
  const share2 = totalVotes ? Math.round((communityVotes.emcee2 / totalVotes) * 100) : 0;

  const tabClass = (active: boolean) =>
    `relative flex min-h-11 items-center gap-2 whitespace-nowrap px-3 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out ${
      active
        ? 'text-fg after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-accent'
        : 'text-fg-muted hover:text-fg'
    }`;

  return (
    <div className="pb-16">

      <header className="border-b border-line-strong bg-bg-inset">
        <div className="shell py-6 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <BattleBreadcrumb
              title={battle.title}
              event={apiBattle.event._id ? { handle: battle.eventHandle, name: battle.eventName } : null}
            />
            <Link
              id="back-to-battles"
              to="/battles"
              search={BATTLES_SEARCH_DEFAULTS}
              activeOptions={{ exact: true }}
              className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All battles
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <LeagueLink
              id={battle.leagueHandle}
              name={battle.league}
              className="strap min-h-8 transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
              plainClassName="strap min-h-8"
            />
            <Link
              to="/events/$eventId"
              params={{ eventId: battle.eventHandle }}
              className={STRAP_LINK_CLASS}
            >
              {battle.eventName}
            </Link>
            <EventDate value={battle.eventDate} className="ml-1 text-sm text-fg-muted tabular-nums" />
          </div>

          <h1 className="mt-4 font-display text-display uppercase text-fg">
            {isOneOnOne ? (
              <>
                <EmceeNameLink emcee={emcee1} />{' '}
                <span className="text-[0.55em] font-semibold text-fg-subtle">vs</span>{' '}
                <EmceeNameLink emcee={emcee2} />
              </>
            ) : (
              battle.title
            )}
          </h1>

          <BattlePartsNav battle={apiBattle} />

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {lyricsData && battle.videoId ? (
              <Link
                to="/battles/$battleId/watch"
                params={{ battleId }}
                search={
                  initialTimestamp !== undefined && !Number.isNaN(initialTimestamp)
                    ? { t: initialTimestamp }
                    : {}
                }
                className={ACCENT_BUTTON_CLASS}
              >
                <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                Watch mode
              </Link>
            ) : null}
            {lyricsData || plainVerseHtml ? (
              <a href="#battle-transcript" className={OUTLINE_BUTTON_CLASS}>
                <AlignLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                Read the lyrics
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                showToastNotification('Link copied to clipboard');
              }}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Copy link
            </button>
          </div>
        </div>
      </header>

      <div className="shell pt-8 sm:pt-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">

          <div className="min-w-0 space-y-12">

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

            {emceeGroups.length === 2 ? (
              <section>
                <div className="section-head">
                  <h2>Tale of the tape</h2>
                  <SuggestCorrectionButton onClick={() => setIsCorrectingMatchup(true)} />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-stretch">
                  <CornerCard group={emceeGroups[0]} corner={0} />
                  <span className="score self-center justify-self-center text-2xl uppercase text-fg-subtle">
                    vs
                  </span>
                  <CornerCard group={emceeGroups[1]} corner={1} />
                </div>
              </section>
            ) : emceeGroups.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>Emcees</h2>
                  <SuggestCorrectionButton onClick={() => setIsCorrectingMatchup(true)} />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {emceeGroups.map((group, index) => (
                    <CornerCard key={group.emcees[0]?.id} group={group} corner={index} />
                  ))}
                </div>
              </section>
            ) : null}

            {isCorrectingMatchup ? (
              <SuggestMatchupCorrectionDialog
                battleId={apiBattle._id}
                lineup={lineup}
                onClose={() => setIsCorrectingMatchup(false)}
              />
            ) : null}

          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {lyricsData ? (
              <BattleLyricsPanel
                key={apiBattle._id}
                battleId={apiBattle._id}
                lyricsData={lyricsData}
                plainVerseHtml={plainVerseHtml}
                title={transcriptTitle}
                activeAnchor={hashAnchor}
                onSeek={youtubePlayer.seekTo}
              />
            ) : plainVerseHtml ? (
              <BattleLyricsPanel
                key={apiBattle._id}
                battleId={apiBattle._id}
                lyricsData={{
                  youtubeId: battle.videoId,
                  video: { title: battle.title, artists: [], lines: [], verseGroups: [] },
                }}
                plainVerseHtml={plainVerseHtml}
                title={transcriptTitle}
              />
            ) : (
              <section aria-labelledby="battle-transcript-missing">
                <div className="section-head">
                  <h2 id="battle-transcript-missing">Transcript</h2>
                </div>
                <EmptyState
                  title="No transcript yet"
                  hint="This battle has not been transcribed. Contributions are welcome. Open a battle with a transcript to see how annotations work."
                  action={
                    <Link
                      to="/battles"
                      search={BATTLES_SEARCH_DEFAULTS}
                      className="wiki text-sm text-fg-muted"
                    >
                      Browse transcribed battles
                    </Link>
                  }
                />
              </section>
            )}
          </div>

          <div className="min-w-0 space-y-12 lg:col-start-1">
            <section>
              <div className="section-head">
                <h2>The decision</h2>
              </div>
              <div className="-mt-2 mb-5 flex overflow-x-auto border-b border-line-strong">
                <button
                  type="button"
                  onClick={() => setActiveVerdictTab('community')}
                  className={tabClass(activeVerdictTab === 'community')}
                >
                  <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Community
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVerdictTab('official')}
                  className={tabClass(activeVerdictTab === 'official')}
                >
                  <Gavel className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Judges ({judging?.length ?? 0})
                </button>
              </div>

              {activeVerdictTab === 'community' ? (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="grid grid-cols-2 gap-px border border-line bg-line">
                    {[
                      { emcee: emcee1, votes: communityVotes.emcee1, share: share1, key: 'emcee1' as const, bar: CORNER_BAR[0] },
                      { emcee: emcee2, votes: communityVotes.emcee2, share: share2, key: 'emcee2' as const, bar: CORNER_BAR[1] },
                    ].map(({ emcee, votes, share, key, bar }) => {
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
                          className={`relative min-w-0 px-4 pb-4 pt-5 text-left transition-colors duration-[--dur-fast] ease-out ${
                            isVoted ? 'bg-surface-2' : 'bg-surface hover:bg-surface-2'
                          }`}
                        >
                          <span className={`absolute inset-x-0 top-0 h-[3px] ${bar}`} aria-hidden="true" />
                          {isVoted ? (
                            <span className="strap strap-accent absolute right-3 top-3 text-xs">
                              <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                              Yours
                            </span>
                          ) : null}
                          <p className="truncate pr-16 font-display text-lg font-bold uppercase text-fg">
                            {emcee?.name ?? '-'}
                          </p>
                          {resultsHidden ? (
                            <p className="score mt-2 text-4xl text-fg-subtle" aria-label="Hidden">
                              ••
                            </p>
                          ) : (
                            <>
                              <p className="score mt-2 text-4xl text-fg">{share}%</p>
                              <p className="tnum mt-1 text-xs text-fg-subtle">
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
                      className="flex h-2 w-full overflow-hidden bg-surface-3"
                      role="img"
                      aria-label={`Vote split: ${share1}% to ${share2}%`}
                    >
                      <div
                        className="h-full bg-mc-1 transition-[width] duration-[--dur-slow] ease-out"
                        style={{ width: `${totalVotes ? share1 : 50}%` }}
                      />
                      <div className="h-full flex-1 bg-mc-2" />
                    </div>
                  )}

                  <p className="text-sm leading-normal text-fg-subtle">
                    Voting is not yet connected to an account, so your pick is kept on
                    this device only and resets when you reload.
                  </p>
                </div>
              ) : judging && judging.length > 0 ? (
                <div className="animate-in fade-in duration-150">
                  <ol className="rows border-y border-line">
                    {judging.map((entry, index) => {
                      const votedEmcees = entry.votedFor
                        .map((id) => getSpeaker(id))
                        .filter((emcee): emcee is Emcee => Boolean(emcee));

                      return (
                        <li
                          key={`${entry.judge.id}-${index}`}
                          className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-3.5"
                        >
                          <span className="score pt-0.5 text-lg text-fg-subtle">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Link
                                to="/emcees/$emceeId"
                                params={{ emceeId: entry.judge.id }}
                                className="wiki min-w-0 truncate font-display text-xl font-bold uppercase text-fg"
                              >
                                {entry.judge.alias}
                              </Link>
                              {votedEmcees.length > 0 && !resultsHidden ? (
                                <span className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs uppercase tracking-label text-fg-subtle">
                                    Voted
                                  </span>
                                  {votedEmcees.map((emcee) => (
                                    <Link
                                      key={emcee.id}
                                      to="/emcees/$emceeId"
                                      params={emceeParams(emcee)}
                                      className="strap strap-accent min-h-7 transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
                                    >
                                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                                      {emcee.name}
                                    </Link>
                                  ))}
                                </span>
                              ) : null}
                            </div>
                            {entry.content && !resultsHidden ? (
                              <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">
                                {entry.content}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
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
            </section>

            <section>
              <div className="section-head">
                <h2>Reviews</h2>
                <span className="score text-xl text-fg-subtle">{reviews.length}</span>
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
                  <div className="min-w-0">
                    <label htmlFor="review-author" className="label block text-fg-subtle">
                      Name or alias
                    </label>
                    <input
                      id="review-author"
                      type="text"
                      placeholder="Optional"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      className="mt-2 min-h-11 w-full border border-line bg-bg px-3 text-base text-fg outline-none transition-colors focus:border-fg"
                    />
                  </div>

                  <div className="min-w-0">
                    <span className="label block text-fg-subtle">Rating</span>
                    <div className="mt-2 flex" role="group" aria-label="Rating out of 5">
                      {[1, 2, 3, 4, 5].map((starNum) => (
                        <button
                          type="button"
                          key={starNum}
                          onClick={() => setReviewRating(starNum)}
                          aria-label={`${starNum} star${starNum === 1 ? '' : 's'}`}
                          aria-pressed={starNum === reviewRating}
                          className="flex h-11 w-10 items-center justify-center transition-colors"
                        >
                          <Star
                            className={`h-5 w-5 ${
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
                    className="mt-2 w-full resize-none border border-line bg-bg px-3 py-2.5 text-base leading-normal text-fg outline-none transition-colors focus:border-fg"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-fg-subtle">
                    Not submitted to the archive yet. Kept on this device.
                  </p>
                  <button type="submit" className={OUTLINE_BUTTON_CLASS}>
                    <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                  <li key={r.id} className="py-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="min-w-0 truncate font-display text-lg font-bold uppercase text-fg">
                        {r.author}
                      </span>
                      <span className="flex shrink-0 gap-0.5" aria-label={`${r.rating} out of 5`}>
                        {[1, 2, 3, 4, 5].map((stIndex) => (
                          <Star
                            key={stIndex}
                            className={`h-3.5 w-3.5 ${
                              stIndex <= r.rating ? 'fill-accent text-accent' : 'text-fg-subtle'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    </div>
                    <p className="tnum mt-0.5 text-xs text-fg-subtle">{r.createdAt}</p>
                    <p className="mt-2 max-w-measure text-base leading-normal text-fg-muted">{r.text}</p>
                  </li>
                ))}
              </ul>
            </section>

            <BattleFacts
              sections={factSections}
              resultsHidden={resultsHidden}
              onReveal={() => setRevealedBattleId(battleId)}
              action={<SuggestCorrectionButton onClick={() => setIsCorrectingFacts(true)} />}
            />

            {isCorrectingFacts ? (
              <SuggestFactsCorrectionDialog
                page="battle"
                pageId={apiBattle._id}
                choices={battleFactChoices(factSections, resultsHidden)}
                onClose={() => setIsCorrectingFacts(false)}
              />
            ) : null}

            {relatedBattles.length > 0 ? (
              <section>
                <div className="section-head">
                  <h2>More from this event</h2>
                  <Link
                    to="/events/$eventId"
                    params={{ eventId: battle.eventHandle }}
                    className={SECTION_ACTION_CLASS}
                  >
                    Full card →
                  </Link>
                </div>
                <p className="-mt-3 mb-3 text-sm text-fg-subtle">
                  <Link
                    to="/events/$eventId"
                    params={{ eventId: battle.eventHandle }}
                    className="wiki"
                  >
                    {battle.eventName}
                  </Link>
                  {' · '}
                  <EventDate value={battle.eventDate} className="tnum" />
                </p>
                <ul className="rows border-y border-line">
                  {relatedBattles.map((rb, index) => (
                    <li key={rb.id} className="fixture grid-cols-[1.75rem_5.5rem_minmax(0,1fr)] gap-x-3">
                      <span className="score text-base text-fg-subtle">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="aspect-video w-full overflow-hidden bg-bg-inset bg-[image:var(--hatch)]">
                        {rb.thumbnail ? (
                          <Img src={rb.thumbnail} alt={`${rb.title} thumbnail`} width={320} height={180} className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <Link
                        to="/battles/$battleId"
                        params={{ battleId: rb.id }}
                        className="stretched min-w-0 truncate font-display text-lg font-bold uppercase leading-tight text-fg"
                      >
                        {rb.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {emceeBattles.map((list) => (
              <EmceeOtherBattles
                key={list.emceeId}
                list={list}
                actionClassName={SECTION_ACTION_CLASS}
              />
            ))}
          </div>
        </div>
      </div>

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 border border-line-strong border-l-[3px] border-l-accent bg-surface px-4 py-3 animate-in fade-in duration-150 sm:bottom-6 sm:right-6 sm:max-w-sm"
        >
          <MessageSquare className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
          <p className="text-sm text-fg">{toastMessage}</p>
        </div>
      ) : null}
    </div>
  );
}
