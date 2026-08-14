import {
  getActiveLyricsContext,
  getGlobalLineIndex,
  groupLinesIntoRounds,
  type RoundSection,
  type SpeakerSection,
} from "#/lib/battle-lyrics/lyrics-structure";
import { sidebarMcSpeaker, sidebarMutedText } from "#/lib/watch-sidebar/sidebar-theme";
import type { McFilter } from "#/lib/battle-lyrics/mc-filter";
import { getVerseGroupsForRound } from "#/lib/battle-lyrics/verse-groups";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import type { BattleVideo } from "#/types/watch/battle";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { useMemo } from "react";

import { useLyricsNavExpanded } from "#/hooks/watch/use-lyrics-nav-expanded";

interface LyricsNavigationBarProps {
  theme: Theme;
  video: BattleVideo;
  activeIndex: number;
  mcFilter: McFilter;
  onSeek: (seconds: number) => void;
  /** Desktop: below header. Mobile: pinned to bottom of watch layout. */
  placement?: "top" | "bottom";
}

function getSpeakerPillStyles(
  theme: Theme,
  speaker: SpeakerSection,
  isActive: boolean,
  isDisabled: boolean,
) {
  if (isDisabled) {
    return cn(
      "cursor-not-allowed border-transparent opacity-40",
      "bg-surface-2 text-fg-subtle",
    );
  }

  if (isActive) {
    if (speaker.mcIndex === 0) {
      return "border-mc-1 bg-mc-1/15 text-mc-1";
    }
    if (speaker.mcIndex === 1) {
      return "border-mc-2 bg-mc-2/15 text-mc-2";
    }
    return "border-line-strong bg-surface-3 text-fg";
  }

  return cn(
    "border-transparent bg-surface-2 hover:bg-surface-3",
    sidebarMcSpeaker(theme, speaker.mcIndex, false),
  );
}

function renderSpeakerPill(
  theme: Theme,
  speaker: SpeakerSection,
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
        "min-w-[4.25rem] rounded-none border px-2 py-1 text-xs font-semibold transition-all",
        getSpeakerPillStyles(theme, speaker, isActive, isDisabled),
      )}
    >
      {speaker.displayName}
    </button>
  );
}

export function LyricsNavigationBar({
  theme,
  video,
  activeIndex,
  mcFilter,
  onSeek,
  placement = "top",
}: LyricsNavigationBarProps) {
  const { isExpanded, toggleExpanded } = useLyricsNavExpanded();
  const mcFilterActive = mcFilter !== "all";
  const rounds = useMemo(() => groupLinesIntoRounds(video), [video]);
  const activeContext = useMemo(
    () =>
      getActiveLyricsContext(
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
      const endIndex = round.startIndex + round.lineCount - 1;
      return activeIndex >= round.startIndex && activeIndex <= endIndex;
    }) ??
    rounds[0];

  const handleRoundClick = (round: RoundSection) => {
    const line = video.lines[round.startIndex];
    if (line) onSeek(line.timestamp);
  };

  const handleSpeakerClick = (speaker: SpeakerSection) => {
    const line = speaker.lines[0];
    if (line) onSeek(line.timestamp);
  };

  const activeRoundVerseGroups = useMemo(() => {
    if (!activeRound) return [];

    return getVerseGroupsForRound(
      video.verseGroups,
      activeRound.roundNumber,
    );
  }, [activeRound, video.verseGroups]);

  const handleVerseGroupClick = (startLineId: number) => {
    const lineIndex = getGlobalLineIndex(video.lines, startLineId);
    const line = video.lines[lineIndex];
    if (line) onSeek(line.timestamp);
  };

  const activeSpeaker = useMemo(() => {
    if (!activeRound || !activeContext) return null;

    return (
      activeRound.speakers.find(
        (speaker) => speaker.speaker === activeContext.speaker.speaker,
      ) ?? activeContext.speaker
    );
  }, [activeRound, activeContext]);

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
        "border-line bg-bg",
      )}
    >
      <div className="battlerap-sidebar-x-padding">
        <div className="battlerap-lyrics-nav-row">
          <div className="battlerap-lyrics-nav-rounds">
            <div className="battlerap-lyrics-nav-label-row">
              <p
                className={cn(
                  "text-[10px] font-semibold tracking-[0.14em] uppercase",
                  sidebarMutedText(theme),
                )}
              >
                Round
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {rounds.map((round) => {
                const isActive = round.roundNumber === activeRound?.roundNumber;

                return (
                  <button
                    key={`round-${round.roundNumber}`}
                    type="button"
                    onClick={() => handleRoundClick(round)}
                    className={cn(
                      "rounded-none px-2.5 py-1 text-xs font-bold transition-colors",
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
                    "text-[10px] font-semibold tracking-[0.14em] uppercase",
                    sidebarMutedText(theme),
                  )}
                >
                  Speaking
                </p>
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
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-none transition-colors",
                      "text-fg-subtle hover:bg-surface-2 hover:text-fg",
                    )}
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

              {isExpanded ? (
                <div className="battlerap-lyrics-nav-timeline">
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
                          key={speaker.speaker}
                          className="flex items-center"
                        >
                          {renderSpeakerPill(
                            theme,
                            speaker,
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
                    true,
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
                "text-xs font-semibold tracking-[0.16em] uppercase",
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
                      "rounded-none border px-2.5 py-1 text-xs font-semibold transition-colors",
                      isActive
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-transparent bg-surface-2 text-fg-muted hover:bg-surface-3 hover:text-fg",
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
