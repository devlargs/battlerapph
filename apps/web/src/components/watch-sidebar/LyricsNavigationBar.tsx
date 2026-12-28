import {
  getActiveLyricsContext,
  getGlobalLineIndex,
  getVerseGroupsForRound,
  groupLinesIntoRounds,
  type McFilter,
  type RoundSection,
  type SpeakerSection,
  type VoiceOutcome,
} from '@battlerapph/data'
import { sidebarMcSpeaker, sidebarMutedText } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import type { BattleVideo } from "#/types/watch/battle";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useMemo } from "react";

import { useLyricsNavExpanded } from "#/hooks/watch/use-lyrics-nav-expanded";
import { useRowScroller } from "#/hooks/watch/use-row-scroller";

const NAV_ICON_BUTTON =
  "flex size-9 shrink-0 items-center justify-center rounded-none text-fg-subtle transition-colors duration-[--dur-fast] ease-out enabled:hover:bg-surface-2 enabled:hover:text-fg enabled:active:bg-surface-3 disabled:opacity-40 md:size-6 pointer-fine:size-6";

interface LyricsNavigationBarProps {
  theme: Theme;
  video: BattleVideo;
  voiceOutcomes: readonly (VoiceOutcome | null)[];
  activeIndex: number | null;
  mcFilter: McFilter;
  onJumpToLine: (lineIndex: number) => void;
  placement?: "top" | "bottom";
}

function getSpeakerPillStyles(
  theme: Theme,
  outcome: VoiceOutcome | null,
  isActive: boolean,
  isDisabled: boolean,
) {
  if (isDisabled) {
    return cn(
      "cursor-not-allowed border-l-line opacity-40",
      "bg-surface-2 text-fg-subtle",
    );
  }

  if (isActive) {
    if (outcome === "won") {
      return "border-l-mc-1 bg-mc-1/15 text-mc-1";
    }
    if (outcome === "lost") {
      return "border-l-mc-2 bg-mc-2/15 text-mc-2";
    }
    return "border-l-fg bg-surface-3 text-fg";
  }

  return cn(
    "border-l-line-strong bg-surface-2 hover:bg-surface-3",
    sidebarMcSpeaker(theme, outcome, false),
  );
}

function renderSpeakerPill(
  theme: Theme,
  speaker: SpeakerSection,
  outcome: VoiceOutcome | null,
  isActive: boolean,
  isDisabled: boolean,
  onClick: () => void,
) {
  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-disabled={isDisabled}
      onClick={onClick}
      className={cn(
        "min-h-9 min-w-[4.25rem] rounded-none border-l-[3px] px-2 font-display text-sm font-bold uppercase tracking-[0.03em] transition-colors duration-[--dur-fast] ease-out md:min-h-7",
        getSpeakerPillStyles(theme, outcome, isActive, isDisabled),
      )}
    >
      {speaker.displayName}
    </button>
  );
}

export function LyricsNavigationBar({
  theme,
  video,
  voiceOutcomes,
  activeIndex,
  mcFilter,
  onJumpToLine,
  placement = "top",
}: LyricsNavigationBarProps) {
  const { isExpanded, toggleExpanded } = useLyricsNavExpanded();
  const mcFilterActive = mcFilter !== "all";
  const rounds = useMemo(() => groupLinesIntoRounds(video), [video]);
  const activeContext = useMemo(
    () =>
      activeIndex === null
        ? null
        : getActiveLyricsContext(
            rounds,
            video.lines,
            activeIndex,
            video.verseGroups,
          ),
    [rounds, video.lines, video.verseGroups, activeIndex],
  );

  const activeRound =
    activeContext?.round ??
    rounds.find((round) => {
      if (activeIndex === null) return false;
      const endIndex = round.startIndex + round.lineCount - 1;
      return activeIndex >= round.startIndex && activeIndex <= endIndex;
    }) ??
    rounds[0];

  const handleRoundClick = (round: RoundSection) => {
    onJumpToLine(round.startIndex);
  };

  const handleSpeakerClick = (speaker: SpeakerSection) => {
    onJumpToLine(speaker.startIndex);
  };

  const activeRoundVerseGroups = useMemo(() => {
    if (!activeRound) return [];

    return getVerseGroupsForRound(
      video.verseGroups,
      activeRound.roundNumber,
    );
  }, [activeRound, video.verseGroups]);

  const handleVerseGroupClick = (startLineId: number) => {
    onJumpToLine(getGlobalLineIndex(video.lines, startLineId));
  };

  const activeSpeaker = useMemo(() => {
    if (!activeRound) return null;
    if (!activeContext) return activeRound.speakers[0] ?? null;

    return (
      activeRound.speakers.find(
        (speaker) => speaker.speaker === activeContext.speaker.speaker,
      ) ?? activeContext.speaker
    );
  }, [activeRound, activeContext]);

  const { rowRef, edges, page } = useRowScroller(
    activeRound?.roundNumber,
    activeContext?.speaker.startIndex ?? null,
  );

  const outcomeOf = (speaker: SpeakerSection) =>
    speaker.mcIndex === null ? null : (voiceOutcomes[speaker.mcIndex] ?? null);

  if (rounds.length === 0) return null;

  const hasExpandableContent =
    (activeRound?.speakers.length ?? 0) > 1 || activeRoundVerseGroups.length > 0;

  return (
    <div
      className={cn(
        "battlerap-lyrics-nav",
        placement === "bottom"
          ? "border-t"
          : "border-b",
        `brp-theme-${theme}`,
        "border-line bg-surface",
      )}
    >
      <div className="battlerap-sidebar-x-padding">
        <div className="battlerap-lyrics-nav-row">
          <div className="battlerap-lyrics-nav-rounds">
            <div className="battlerap-lyrics-nav-label-row">
              <p
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.08em]",
                  sidebarMutedText(theme),
                )}
              >
                Round
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {rounds.map((round) => {
                const isActive =
                  activeIndex !== null &&
                  round.roundNumber === activeRound?.roundNumber;

                return (
                  <button
                    key={`round-${round.roundNumber}`}
                    type="button"
                    onClick={() => handleRoundClick(round)}
                    className={cn(
                      "min-h-9 min-w-9 rounded-none px-2 font-display text-sm font-bold uppercase tracking-[0.03em] tabular-nums transition-colors duration-[--dur-fast] ease-out md:min-h-7 md:min-w-7",
                      isActive
                        ? "bg-accent text-accent-fg"
                        : "bg-surface-2 text-fg-muted hover:bg-surface-3 hover:text-fg",
                    )}
                  >
                    {round.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeRound && activeRound.speakers.length > 0 ? (
            <div
              className="battlerap-lyrics-nav-speaking"
              data-theme={theme}
            >
              <div className="battlerap-lyrics-nav-label-row justify-between gap-2">
                <p
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.08em]",
                    sidebarMutedText(theme),
                  )}
                >
                  Speaking
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  {edges.overflows ? (
                    <div className="flex items-center gap-1 pointer-coarse:hidden">
                      <button
                        type="button"
                        aria-label="Previous speakers"
                        disabled={edges.atStart}
                        onClick={() => page(-1)}
                        className={NAV_ICON_BUTTON}
                      >
                        <ChevronLeft className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next speakers"
                        disabled={edges.atEnd}
                        onClick={() => page(1)}
                        className={NAV_ICON_BUTTON}
                      >
                        <ChevronRight className="size-4" />
                      </button>
                    </div>
                  ) : null}
                  {hasExpandableContent ? (
                    <button
                      type="button"
                      onClick={toggleExpanded}
                      aria-expanded={isExpanded}
                      aria-label={
                        isExpanded
                          ? "Collapse navigation"
                          : "Expand navigation"
                      }
                      className={NAV_ICON_BUTTON}
                    >
                      {isExpanded ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                    </button>
                  ) : (
                    <div
                      className="battlerap-lyrics-nav-label-row-spacer"
                      aria-hidden
                    />
                  )}
                </div>
              </div>

              {isExpanded ? (
                <div ref={rowRef} className="battlerap-lyrics-nav-timeline">
                  <div className="flex min-w-max items-center">
                    {activeRound.speakers.map((speaker, index) => {
                      const isDisabled =
                        mcFilterActive &&
                        speaker.mcIndex !== null &&
                        speaker.mcIndex !== mcFilter;
                      const isActive =
                        !isDisabled &&
                        activeContext?.round.roundNumber ===
                          activeRound.roundNumber &&
                        activeContext.speaker.speaker === speaker.speaker;
                      const isLast = index === activeRound.speakers.length - 1;

                      return (
                        <div
                          key={speaker.startIndex}
                          data-row-key={speaker.startIndex}
                          className="flex items-center"
                        >
                          {renderSpeakerPill(
                            theme,
                            speaker,
                            outcomeOf(speaker),
                            isActive,
                            isDisabled,
                            () => {
                              if (!isDisabled) handleSpeakerClick(speaker);
                            },
                          )}

                          {!isLast ? (
                            <div
                              className={cn(
                                "flex items-center px-1.5 sm:px-2",
                                "text-fg-subtle/60",
                              )}
                              aria-hidden
                            >
                              <div
                                className={cn(
                                  "h-px w-4 sm:w-6",
                                  "bg-line-strong",
                                )}
                              />
                              <ChevronRight className="size-4 shrink-0" />
                              <div
                                className={cn(
                                  "h-px w-4 sm:w-6",
                                  "bg-line-strong",
                                )}
                              />
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : activeSpeaker ? (
                <div className="flex items-center">
                  {renderSpeakerPill(
                    theme,
                    activeSpeaker,
                    outcomeOf(activeSpeaker),
                    activeContext !== null,
                    mcFilterActive &&
                      activeSpeaker.mcIndex !== null &&
                      activeSpeaker.mcIndex !== mcFilter,
                    () => handleSpeakerClick(activeSpeaker),
                  )}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {isExpanded && activeRoundVerseGroups.length > 0 ? (
          <div className="battlerap-lyrics-nav-verses mt-3 border-t pt-3">
            <p
              className={cn(
                "font-mono text-[10px] uppercase tracking-[0.08em]",
                sidebarMutedText(theme),
              )}
            >
              Bars
            </p>
            <div className="flex flex-wrap gap-2">
              {activeRoundVerseGroups.map((group, groupIndex) => {
                const isActive = activeContext?.verseGroup?.id === group.id;

                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => handleVerseGroupClick(group.startLineId)}
                    title={group.label}
                    className={cn(
                      "min-h-9 rounded-none border px-2 text-xs font-medium transition-colors duration-[--dur-fast] ease-out md:min-h-7",
                      isActive
                        ? "border-fg bg-fg text-fg-inverse"
                        : "border-line-strong text-fg-muted hover:border-fg hover:text-fg",
                    )}
                  >
                    {group.label ?? `V${groupIndex + 1}`}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
