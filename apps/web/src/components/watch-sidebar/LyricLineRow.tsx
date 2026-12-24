import { Highlighter } from "lucide-react";

import {
  LineCorrectionButton,
  PendingReviewBadge,
} from "#/components/watch-sidebar/LineCorrectionButton";
import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { LineNoteBlock } from "#/components/watch-sidebar/LineNoteBlock";
import { RhymeHighlightedText } from "#/components/watch-sidebar/RhymeHighlightedText";
import { Button } from "#/components/watch-sidebar/ui/button";
import {
  getLineFontSize,
  getLineTypographyClasses,
  getTimestampFontSize,
  getTimestampTypographyClasses,
} from "#/hooks/watch/use-lyrics-size";
import {
  sidebarActiveLine,
  sidebarIconButton,
  sidebarInactiveLine,
  sidebarMcSpeaker,
  sidebarSubtleText,
} from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import { isRoundMarker, type ReferenceDisplayContext } from '@battlerapph/data'
import type { LyricLine, RhymeSyllable, VerseReference } from "#/types/watch/battle";
import { formatTimestamp } from "@battlerapph/utils";

interface LyricLineRowProps {
  theme: Theme;
  line: LyricLine;
  index: number;
  activeIndex: number | null;
  fontScale: number;
  mcIndex: number | null;
  isAnnotating: boolean;
  isCorrecting: boolean;
  isPendingReview: boolean;
  annotationCount: number;
  rhymeSyllables?: RhymeSyllable[];
  showRhymeHighlights: boolean;
  lineReferences?: VerseReference[];
  highlightReferences?: VerseReference[];
  referenceContext?: ReferenceDisplayContext;
  lineRef: (el: HTMLButtonElement | null) => void;
  onSeek: (timestamp: number) => void;
  onToggleAnnotation: (line: LyricLine) => void;
  onToggleCorrection: (line: LyricLine) => void;
}

export function LyricLineRow({
  theme,
  line,
  index,
  activeIndex,
  fontScale,
  mcIndex,
  isAnnotating,
  isCorrecting,
  isPendingReview,
  annotationCount,
  rhymeSyllables,
  showRhymeHighlights,
  lineReferences = [],
  highlightReferences = [],
  referenceContext,
  lineRef,
  onSeek,
  onToggleAnnotation,
  onToggleCorrection,
}: LyricLineRowProps) {
  const isActive = activeIndex !== null && index === activeIndex;
  const distance =
    activeIndex === null ? 99 : Math.abs(index - activeIndex);

  const isPast = activeIndex !== null && index < activeIndex;
  const rowRing = isCorrecting
    ? "rounded-none outline outline-1 outline-accent/60 outline-offset-2"
    : isAnnotating
      ? "rounded-none outline outline-1 outline-mc-1/60 outline-offset-2"
      : null;

  const annotationSummary =
    annotationCount === 1
      ? "1 annotation for this line"
      : `${annotationCount} annotations for this line`;

  if (isRoundMarker(line.text)) {
    return (
      <div data-line-id={line.id} className="relative">
        <button
          ref={lineRef}
          type="button"
          onClick={() => onSeek(line.timestamp)}
          className="group flex w-full items-center gap-3 rounded-none pt-6 pb-2 text-left"
        >
          <span
            className={cn(
              "shrink-0 px-2 pb-0.5 pt-1 font-display text-base font-bold uppercase leading-none tracking-[0.04em] transition-colors duration-[--dur] ease-out",
              isActive ? "bg-accent text-accent-fg" : "bg-fg text-fg-inverse",
            )}
          >
            {line.text}
          </span>
          <span aria-hidden className="h-px flex-1 bg-line-strong" />
          <span className={cn("font-mono text-xs tabular-nums", sidebarSubtleText(theme))}>
            {formatTimestamp(line.timestamp)}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div data-line-id={line.id} className={cn("relative", rowRing)}>
      <button
        ref={lineRef}
        type="button"
        onClick={() => onSeek(line.timestamp)}
        className={cn(
          "group w-full rounded-none border-l-[3px] py-2.5 pl-3 pr-[6rem] text-left transition-[color,background-color,border-color,opacity] duration-[--dur-slow] ease-out sm:py-3 md:pr-[5.25rem]",
          isActive
            ? sidebarActiveLine(theme, "border-accent bg-accent-soft")
            : sidebarInactiveLine(
                theme,
                "border-transparent hover:bg-surface-2",
                isPast ? "" : "text-fg/80",
              ),
        )}
        style={{
          opacity: isActive ? 1 : Math.max(0.55, 1 - distance * 0.08),
        }}
      >
        <span
          className={cn(
            "tabular-nums transition-colors",
            getTimestampTypographyClasses(isActive),
            isActive
              ? sidebarMcSpeaker(theme, mcIndex, true)
              : sidebarSubtleText(theme),
            !isActive && "group-hover:text-fg-muted",
          )}
          style={{
            fontSize: getTimestampFontSize(isActive, fontScale),
          }}
        >
          {formatTimestamp(line.timestamp)}
        </span>
        <span
          className={cn(
            "block max-w-[62ch]",
            getLineTypographyClasses(distance, isActive),
            isActive
              ? "font-semibold leading-[1.25] tracking-[-0.01em]"
              : "font-medium leading-[1.5] tracking-normal",
            annotationCount > 0 &&
              "underline decoration-mc-1/70 decoration-dotted decoration-2 underline-offset-[0.22em]",
          )}
          style={{
            fontSize: getLineFontSize(distance, isActive, fontScale),
          }}
        >
          <RhymeHighlightedText
            text={line.text}
            syllables={rhymeSyllables}
            enabled={showRhymeHighlights}
          />
        </span>
        {isPendingReview ? <PendingReviewBadge /> : null}
      </button>

      {referenceContext && lineReferences.length > 0 ? (
        <ReferenceChipList
          theme={theme}
          references={lineReferences}
          context={referenceContext}
          variant="line"
          className="ml-4 mr-[6rem] md:mr-[5.25rem]"
        />
      ) : null}

      {referenceContext && highlightReferences.length > 0 ? (
        <ReferenceChipList
          theme={theme}
          references={highlightReferences}
          context={referenceContext}
          lineText={line.text}
          variant="highlight"
          className="ml-4 mr-[6rem] md:mr-[5.25rem]"
        />
      ) : null}

      {annotationCount > 0 ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleAnnotation(line);
          }}
          className={cn(
            "battlerap-line-annotation-summary ml-4 min-h-8 w-full max-w-[calc(100%-7rem)] rounded-none py-1 text-left font-mono text-xs transition-colors md:max-w-[calc(100%-6.25rem)]",
            "text-mc-1 underline decoration-dotted underline-offset-4 hover:bg-mc-1/10",
          )}
        >
          {annotationSummary}
        </button>
      ) : null}

      {line.note && annotationCount === 0 ? (
        <LineNoteBlock theme={theme} note={line.note} className="ml-4 mr-[6rem] md:mr-[5.25rem]" />
      ) : null}

      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-active={isAnnotating ? "true" : undefined}
        aria-label={`Annotate line at ${formatTimestamp(line.timestamp)}`}
        aria-expanded={isAnnotating}
        onClick={(event) => {
          event.stopPropagation();
          onToggleAnnotation(line);
        }}
        className={cn(
          "battlerap-line-annotate-btn absolute top-1.5 right-0 size-11 rounded-none md:size-9",
          sidebarIconButton(theme),
          isAnnotating && "bg-mc-1/15 text-mc-1",
        )}
      >
        <Highlighter className="size-4" />
      </Button>

      <LineCorrectionButton
        theme={theme}
        line={line}
        isCorrecting={isCorrecting}
        onToggle={onToggleCorrection}
        className="top-1.5 right-11 md:right-9"
      />

    </div>
  );
}
