import { Fragment, useCallback, useMemo } from "react";
import { Highlighter } from "lucide-react";

import { LineNoteBlock } from "#/components/watch-sidebar/LineNoteBlock";
import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { RhymeHighlightedText } from "#/components/watch-sidebar/RhymeHighlightedText";
import { Button } from "#/components/watch-sidebar/ui/button";
import { VerseGroupCard } from "#/components/watch-sidebar/VerseGroupCard";
import {
  getPlainLineFontSize,
  getPlainTimestampFontSize,
} from "#/hooks/watch/use-lyrics-size";
import { formatTimestamp } from "#/lib/battle-lyrics/lyrics";
import { isRoundMarker } from "#/lib/battle-lyrics/lyrics-structure";
import {
  filterContentBlocks,
  type McFilter,
} from "#/lib/battle-lyrics/mc-filter";
import {
  sidebarIconButton,
  sidebarMcSpeaker,
  sidebarMutedText,
  sidebarSubtleText,
} from "#/lib/watch-sidebar/sidebar-theme";
import { buildRhymeSyllablesByLineId } from "#/lib/battle-lyrics/rhyme-tags";
import {
  buildContentBlocks,
  isNewSpeakerTurn,
  type LineItem,
} from "#/lib/battle-lyrics/verse-groups";
import {
  getHighlightReferencesForLine,
  getLineScopedReferencesForLine,
  getReferencesForVerseGroup,
  type ReferenceDisplayContext,
} from "#/lib/battle-lyrics/references";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import type { BattleContext } from "#/types/watch/battle-context";
import type { BattleVideo, LyricLine } from "#/types/watch/battle";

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
          className={cn(
            "pt-8 pb-2 text-lg font-bold tracking-tight sm:text-xl",
            theme === "dark" ? "text-white" : "text-zinc-900",
          )}
        >
          {line.text}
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
              "pt-6 pb-1 text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm",
              sidebarMcSpeaker(theme, mcIndex, false),
            )}
          >
            {line.speaker}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => handleSeek(line.timestamp)}
          className={cn(
            "group w-full rounded-lg py-1 pr-10 text-left transition-colors",
            theme === "dark" ? "hover:bg-white/5" : "hover:bg-zinc-100/80",
          )}
        >
          <span
            className={cn(
              "block font-mono",
              sidebarSubtleText(theme),
              theme === "dark"
                ? "group-hover:text-white/55"
                : "group-hover:text-zinc-500",
            )}
            style={{
              fontSize: getPlainTimestampFontSize(fontScale),
            }}
          >
            {formatTimestamp(line.timestamp)}
          </span>
          <span
            className={cn(
              "block font-medium leading-snug",
              theme === "dark" ? "text-white/90" : "text-zinc-800",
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
        </button>

        {lineReferences.length > 0 ? (
          <ReferenceChipList
            theme={theme}
            references={lineReferences}
            context={referenceContext}
            variant="line"
            className="ml-1 mr-10"
          />
        ) : null}

        {highlightReferences.length > 0 ? (
          <ReferenceChipList
            theme={theme}
            references={highlightReferences}
            context={referenceContext}
            lineText={line.text}
            variant="highlight"
            className="ml-1 mr-10"
          />
        ) : null}

        {annotationCount > 0 ? (
          <button
            type="button"
            onClick={() => onToggleAnnotation(line)}
            className={cn(
              "py-1 text-left text-xs font-medium",
              theme === "dark"
                ? "text-amber-300/90 hover:text-amber-200"
                : "text-amber-800 hover:text-amber-900",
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
            "battlerap-line-annotate-btn absolute top-1 right-0 size-8 rounded-lg",
            sidebarIconButton(theme),
            isAnnotating &&
              (theme === "dark" ? "bg-amber-400/15" : "bg-amber-100"),
          )}
        >
          <Highlighter className="size-3.5" />
        </Button>
      </div>
    );
  };

  return (
    <div className="battlerap-sidebar-x-padding battlerap-lyrics-content battlerap-plain-lyrics flex flex-col gap-1 py-12 text-sm leading-relaxed sm:text-base">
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
                  "pt-6 pb-1 text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm",
                  sidebarMcSpeaker(theme, mcIndex, false),
                )}
              >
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
