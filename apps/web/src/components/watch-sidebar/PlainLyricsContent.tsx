import { Fragment, useCallback, useMemo } from "react";
import { Highlighter } from "lucide-react";

import {
  LineCorrectionButton,
  PendingReviewBadge,
} from "#/components/watch-sidebar/LineCorrectionButton";
import { LineNoteBlock } from "#/components/watch-sidebar/LineNoteBlock";
import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { RhymeHighlightedText } from "#/components/watch-sidebar/RhymeHighlightedText";
import { Button } from "#/components/watch-sidebar/ui/button";
import { VerseGroupCard } from "#/components/watch-sidebar/VerseGroupCard";
import {
  getPlainLineFontSize,
  getPlainTimestampFontSize,
} from "#/hooks/watch/use-lyrics-size";
import {
  buildContentBlocks,
  buildRhymeSyllablesByLineId,
  filterContentBlocks,
  getHighlightReferencesForLine,
  getLineScopedReferencesForLine,
  getReferencesForVerseGroup,
  isNewSpeakerTurn,
  isRoundMarker,
  type LineItem,
  type McFilter,
  type ReferenceDisplayContext,
} from '@battlerapph/data'
import {
  sidebarIconButton,
  sidebarMcSpeaker,
  sidebarMutedText,
  sidebarSubtleText,
} from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import type { BattleContext } from "#/types/watch/battle-context";
import type { BattleVideo, LyricLine } from "#/types/watch/battle";
import { formatTimestamp } from "@battlerapph/utils";

interface PlainLyricsContentProps {
  theme: Theme;
  video: BattleVideo;
  context: BattleContext;
  fontScale: number;
  speakerMetaMap: Map<
    string,
    { displayName: string; mcIndex: number }
  >;
  mcFilter: McFilter;
  countForLine: (lineId: number) => number;
  annotatingLineId: number | null;
  correctingLineId: number | null;
  isPendingReview: (lineId: number) => boolean;
  onToggleCorrection: (line: LyricLine) => void;
  onSeek: (seconds: number) => void;
  onToggleAnnotation: (line: LyricLine) => void;
  showRhymeHighlights: boolean;
}

function isNavSpeaker(speaker: string): boolean {
  return speaker !== "UNKNOWN" && speaker !== "Unassigned";
}

export function PlainLyricsContent({
  theme,
  video,
  context,
  fontScale,
  speakerMetaMap,
  mcFilter,
  countForLine,
  annotatingLineId,
  correctingLineId,
  isPendingReview,
  onToggleCorrection,
  onSeek,
  onToggleAnnotation,
  showRhymeHighlights,
}: PlainLyricsContentProps) {
  const rhymeSyllablesByLineId = useMemo(
    () => buildRhymeSyllablesByLineId(video.rhymeTags),
    [video.rhymeTags],
  );
  const referenceContext = useMemo(
    (): ReferenceDisplayContext => ({
      lines: video.lines,
      verseGroups: video.verseGroups,
      currentBattleId: context.battleId,
      battleSlug: context.slug,
      emceeAliasesById: context.emceeAliasesById,
      emceeSlugsById: context.emceeSlugsById,
      leagueName: context.leagueName,
      leagueId: context.leagueId,
      leagueSlug: context.leagueSlug,
      eventName: context.eventName,
      eventId: context.eventId,
      eventSlug: context.eventSlug,
    }),
    [
      video.lines,
      video.verseGroups,
      context.battleId,
      context.slug,
      context.emceeAliasesById,
      context.emceeSlugsById,
      context.leagueName,
      context.leagueId,
      context.leagueSlug,
      context.eventName,
      context.eventId,
      context.eventSlug,
    ],
  );
  const battleReferences = video.references ?? [];
  const handleSeek = useCallback(
    (timestamp: number) => {
      onSeek(timestamp);
    },
    [onSeek],
  );

  const contentBlocks = useMemo(
    () => buildContentBlocks(video.lines, video.verseGroups),
    [video.lines, video.verseGroups],
  );
  const filteredBlocks = useMemo(
    () => filterContentBlocks(contentBlocks, mcFilter, speakerMetaMap),
    [contentBlocks, mcFilter, speakerMetaMap],
  );
  const visibleLineCount = useMemo(
    () =>
      filteredBlocks.reduce((count, block) => count + block.items.length, 0),
    [filteredBlocks],
  );

  const renderPlainLine = (item: LineItem, inVerseGroup = false) => {
    const { line, index } = item;

    if (isRoundMarker(line.text)) {
      return (
        <p
          key={line.id}
          className="flex items-center gap-3 pt-8 pb-2"
        >
          <span className="shrink-0 bg-fg px-2 pb-0.5 pt-1 font-display text-base font-bold uppercase leading-none tracking-[0.04em] text-fg-inverse">
            {line.text}
          </span>
          <span aria-hidden className="h-px flex-1 bg-line-strong" />
        </p>
      );
    }

    const showSpeaker =
      !inVerseGroup &&
      isNavSpeaker(line.speaker) &&
      isNewSpeakerTurn(video.lines, index);
    const mcIndex = speakerMetaMap.get(line.speaker)?.mcIndex ?? null;
    const annotationCount = countForLine(line.id);
    const isAnnotating = annotatingLineId === line.id;
    const annotationSummary =
      annotationCount === 1
        ? "1 annotation for this line"
        : `${annotationCount} annotations for this line`;
    const lineReferences = getLineScopedReferencesForLine(battleReferences, line.id);
    const highlightReferences = getHighlightReferencesForLine(battleReferences, line.id);

    return (
      <div key={line.id} data-line-id={line.id} className="relative flex flex-col">
        {showSpeaker ? (
          <p
            className={cn(
              "flex items-center gap-2 pt-6 pb-1 font-display text-lg font-bold uppercase leading-none tracking-[0.04em]",
              sidebarMcSpeaker(theme, mcIndex, false),
            )}
          >
            <span aria-hidden className="h-4 w-[3px] shrink-0 bg-current" />
            {line.speaker}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => handleSeek(line.timestamp)}
          className={cn(
            "group w-full rounded-none py-1.5 pl-2 pr-[5.75rem] text-left md:pr-[4.75rem] transition-colors duration-[--dur-fast] ease-out",
            "hover:bg-surface-2",
          )}
        >
          <span
            className={cn(
              "block font-mono tabular-nums",
              sidebarSubtleText(theme),
              "group-hover:text-fg-muted",
            )}
            style={{
              fontSize: getPlainTimestampFontSize(fontScale),
            }}
          >
            {formatTimestamp(line.timestamp)}
          </span>
          <span
            className={cn(
              "block max-w-[62ch] leading-[1.6]",
              "text-fg",
              annotationCount > 0 &&
                "underline decoration-mc-1/70 decoration-dotted decoration-2 underline-offset-[0.22em]",
            )}
            style={{
              fontSize: getPlainLineFontSize(fontScale),
            }}
          >
            <RhymeHighlightedText
              text={line.text}
              syllables={rhymeSyllablesByLineId.get(line.id)}
              enabled={showRhymeHighlights}
            />
          </span>
          {isPendingReview(line.id) ? <PendingReviewBadge /> : null}
        </button>

        {lineReferences.length > 0 ? (
          <ReferenceChipList
            theme={theme}
            references={lineReferences}
            context={referenceContext}
            variant="line"
            className="ml-2 mr-[5.75rem] md:mr-[4.75rem]"
          />
        ) : null}

        {highlightReferences.length > 0 ? (
          <ReferenceChipList
            theme={theme}
            references={highlightReferences}
            context={referenceContext}
            lineText={line.text}
            variant="highlight"
            className="ml-2 mr-[5.75rem] md:mr-[4.75rem]"
          />
        ) : null}

        {annotationCount > 0 ? (
          <button
            type="button"
            onClick={() => onToggleAnnotation(line)}
            className={cn(
              "ml-2 min-h-8 py-1 text-left font-mono text-xs",
              "text-mc-1 underline decoration-dotted underline-offset-4 hover:bg-mc-1/10",
            )}
          >
            {annotationSummary}
          </button>
        ) : null}

        {line.note && annotationCount === 0 ? (
          <LineNoteBlock theme={theme} note={line.note} className="mb-2" />
        ) : null}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-active={isAnnotating ? "true" : undefined}
          aria-label={`Annotate line at ${formatTimestamp(line.timestamp)}`}
          onClick={(event) => {
            event.stopPropagation();
            onToggleAnnotation(line);
          }}
          className={cn(
            "battlerap-line-annotate-btn absolute top-1 right-0 size-11 rounded-none md:size-9",
            sidebarIconButton(theme),
            isAnnotating && "bg-mc-1/15 text-mc-1",
          )}
        >
          <Highlighter className="size-3.5" />
        </Button>

        <LineCorrectionButton
          theme={theme}
          line={line}
          isCorrecting={correctingLineId === line.id}
          onToggle={onToggleCorrection}
          className="top-1 right-11 md:right-9"
        />
      </div>
    );
  };

  return (
    <div lang="fil" className="battlerap-sidebar-x-padding battlerap-lyrics-content battlerap-plain-lyrics flex flex-col gap-1 py-10 text-sm leading-relaxed sm:text-base">
      {filteredBlocks.map((block) => {
        if (block.kind === "ungrouped") {
          return block.items.map((item) => renderPlainLine(item));
        }

        const firstItem = block.items[0];
        const firstLine = firstItem?.line;
        const mcIndex = firstLine
          ? (speakerMetaMap.get(firstLine.speaker)?.mcIndex ?? null)
          : null;
        const showSpeakerBeforeGroup =
          Boolean(firstItem) &&
          Boolean(firstLine) &&
          isNavSpeaker(firstLine.speaker) &&
          isNewSpeakerTurn(video.lines, firstItem.index);

        return (
          <Fragment key={block.group.id}>
            {showSpeakerBeforeGroup ? (
              <p
                className={cn(
                  "flex items-center gap-2 pt-6 pb-1 font-display text-lg font-bold uppercase leading-none tracking-[0.04em]",
                  sidebarMcSpeaker(theme, mcIndex, false),
                )}
              >
                <span aria-hidden className="h-4 w-[3px] shrink-0 bg-current" />
                {firstLine.speaker}
              </p>
            ) : null}
            <VerseGroupCard
              theme={theme}
              group={block.group}
              mcIndex={mcIndex}
              isActive={false}
              groupReferences={getReferencesForVerseGroup(
                battleReferences,
                block.group.id,
              )}
              referenceContext={referenceContext}
            >
              {block.items.map((item) => renderPlainLine(item, true))}
            </VerseGroupCard>
          </Fragment>
        );
      })}

      {visibleLineCount === 0 ? (
        <p className={cn("py-8 text-center", sidebarMutedText(theme))}>
          No lines for this MC. Choose All in settings to see the full battle.
        </p>
      ) : null}

      {video.lines.length === 0 ? (
        <p className={cn("py-8 text-center", sidebarMutedText(theme))}>
          No lyrics available.
        </p>
      ) : null}
    </div>
  );
}
