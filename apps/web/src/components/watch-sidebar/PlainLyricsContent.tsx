import { type CSSProperties, Fragment, type ReactNode, useCallback, useMemo } from "react";

import { LineCorrectionNote } from "#/components/line-correction/LineCorrectionNote";
import type { LineCorrection } from "#/hooks/use-line-corrections";
import { LineNoteBlock } from "#/components/watch-sidebar/LineNoteBlock";
import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { RhymeHighlightedText } from "#/components/watch-sidebar/RhymeHighlightedText";
import { VerseGroupCard } from "#/components/watch-sidebar/VerseGroupCard";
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
  type VoiceOutcome,
} from '@battlerapph/data'
import {
  sidebarMcSpeaker,
  sidebarMutedText,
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
  voiceOutcomes: readonly (VoiceOutcome | null)[];
  mcFilter: McFilter;
  countForLine: (lineId: number) => number;
  correctionOf: (lineId: number) => LineCorrection | null;
  editorFor: (line: LyricLine) => ReactNode;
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
  voiceOutcomes,
  mcFilter,
  countForLine,
  correctionOf,
  editorFor,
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

  const outcomeOf = (speaker: string) => {
    const mcIndex = speakerMetaMap.get(speaker)?.mcIndex;
    return mcIndex === undefined ? null : (voiceOutcomes[mcIndex] ?? null);
  };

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
    const outcome = outcomeOf(line.speaker);
    const annotationCount = countForLine(line.id);
    const annotationSummary =
      annotationCount === 1
        ? "1 annotation for this line"
        : `${annotationCount} annotations for this line`;
    const correction = correctionOf(line.id);
    const editor = editorFor(line);
    const lineReferences = getLineScopedReferencesForLine(battleReferences, line.id);
    const highlightReferences = getHighlightReferencesForLine(battleReferences, line.id);

    return (
      <div key={line.id} className="flex flex-col">
        {showSpeaker ? (
          <p
            className={cn(
              "flex items-center gap-2 pt-6 pb-1 font-display text-lg font-bold uppercase leading-none tracking-[0.04em]",
              sidebarMcSpeaker(theme, outcome, false),
            )}
          >
            <span aria-hidden className="h-4 w-[3px] shrink-0 bg-current" />
            {line.speaker}
          </p>
        ) : null}

        <div
          data-line-id={line.id}
          data-noted={annotationCount > 0 ? "" : undefined}
          className="pline"
        >
          {editor ? (
            <div className="pline-edit">
              <span className="pline-time">{formatTimestamp(line.timestamp)}</span>
              {editor}
            </div>
          ) : (
            <button
              type="button"
              data-line-seek=""
              onClick={() => handleSeek(line.timestamp)}
              className="pline-seek"
            >
              <span className="pline-time">{formatTimestamp(line.timestamp)}</span>
              <span className="pline-text">
                <RhymeHighlightedText
                  text={line.text}
                  syllables={rhymeSyllablesByLineId.get(line.id)}
                  enabled={showRhymeHighlights}
                />
              </span>
              <LineCorrectionNote correction={correction} />
            </button>
          )}

          {lineReferences.length > 0 ? (
            <ReferenceChipList
              theme={theme}
              references={lineReferences}
              context={referenceContext}
              variant="line"
              className="pline-aside"
            />
          ) : null}

          {highlightReferences.length > 0 ? (
            <ReferenceChipList
              theme={theme}
              references={highlightReferences}
              context={referenceContext}
              lineText={line.text}
              variant="highlight"
              className="pline-aside"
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
        </div>
      </div>
    );
  };

  return (
    <div
      lang="fil"
      style={{ "--ws": fontScale / 100 } as CSSProperties}
      className="battlerap-sidebar-x-padding battlerap-lyrics-content battlerap-plain-lyrics flex flex-col gap-1 py-10 text-sm leading-relaxed sm:text-base">
      {filteredBlocks.map((block) => {
        if (block.kind === "ungrouped") {
          return block.items.map((item) => renderPlainLine(item));
        }

        const firstItem = block.items[0];
        const firstLine = firstItem?.line;
        const outcome = firstLine ? outcomeOf(firstLine.speaker) : null;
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
                  sidebarMcSpeaker(theme, outcome, false),
                )}
              >
                <span aria-hidden className="h-4 w-[3px] shrink-0 bg-current" />
                {firstLine.speaker}
              </p>
            ) : null}
            <VerseGroupCard
              theme={theme}
              group={block.group}
              outcome={outcome}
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
