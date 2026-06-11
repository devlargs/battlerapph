import { Highlighter, PenLine } from "lucide-react";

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
import { formatTimestamp } from "#/lib/battle-lyrics/lyrics";
import {
  sidebarActiveLine,
  sidebarIconButton,
  sidebarInactiveLine,
  sidebarMcSpeaker,
  sidebarSubtleText,
} from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import type { ReferenceDisplayContext } from "#/lib/battle-lyrics/references";
import type { LyricLine, RhymeSyllable, VerseReference } from "#/types/watch/battle";

interface LyricLineRowProps {
  theme: Theme;
  line: LyricLine;
  index: number;
  activeIndex: number | null;
  fontScale: number;
  mcIndex: number | null;
  isPendingReview: boolean;
  isCorrecting: boolean;
  isAnnotating: boolean;
  annotationCount: number;
  rhymeSyllables?: RhymeSyllable[];
  showRhymeHighlights: boolean;
  lineReferences?: VerseReference[];
  highlightReferences?: VerseReference[];
  referenceContext?: ReferenceDisplayContext;
  lineRef: (el: HTMLButtonElement | null) => void;
  onSeek: (timestamp: number) => void;
  onToggleCorrection: (line: LyricLine) => void;
  onToggleAnnotation: (line: LyricLine) => void;
}

export function LyricLineRow({
  theme,
  line,
  index,
  activeIndex,
  fontScale,
  mcIndex,
  isPendingReview,
  isCorrecting,
  isAnnotating,
  annotationCount,
  rhymeSyllables,
  showRhymeHighlights,
  lineReferences = [],
  highlightReferences = [],
  referenceContext,
  lineRef,
  onSeek,
  onToggleCorrection,
  onToggleAnnotation,
}: LyricLineRowProps) {
  const isActive = activeIndex !== null && index === activeIndex;
  const distance =
    activeIndex === null ? 99 : Math.abs(index - activeIndex);

  const rowRing =
    isCorrecting || isAnnotating
      ? isCorrecting
        ? theme === "dark"
          ? "rounded-2xl ring-2 ring-pink-500/40 ring-offset-2 ring-offset-black/85"
          : "rounded-2xl ring-2 ring-pink-500/35 ring-offset-2 ring-offset-white/95"
        : theme === "dark"
          ? "rounded-2xl ring-2 ring-amber-400/40 ring-offset-2 ring-offset-black/85"
          : "rounded-2xl ring-2 ring-amber-500/35 ring-offset-2 ring-offset-white/95"
      : null;

  const annotationSummary =
    annotationCount === 1
      ? "1 annotation for this line"
      : `${annotationCount} annotations for this line`;

  return (
    <div data-line-id={line.id} className={cn("relative", rowRing)}>
      <button
        ref={lineRef}
        type="button"
        onClick={() => onSeek(line.timestamp)}
        className={cn(
          "group w-full rounded-2xl py-2.5 pr-[4.5rem] text-left transition-all duration-500 ease-out sm:py-3 sm:pr-20",
          isActive ? sidebarActiveLine(theme) : sidebarInactiveLine(theme),
        )}
        style={{
          opacity: isActive ? 1 : Math.max(0.2, 1 - distance * 0.14),
        }}
      >
        <span
          className={cn(
            "transition-colors",
            getTimestampTypographyClasses(isActive),
            isActive
              ? sidebarMcSpeaker(theme, mcIndex, true)
              : sidebarSubtleText(theme),
            !isActive &&
              (theme === "dark"
                ? "group-hover:text-white/45"
                : "group-hover:text-zinc-500"),
          )}
          style={{
            fontSize: getTimestampFontSize(isActive, fontScale),
          }}
        >
          {formatTimestamp(line.timestamp)}
        </span>
        <span
          className={cn(
            "block transition-all duration-500 ease-out",
            getLineTypographyClasses(distance, isActive),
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
        {isPendingReview ? (
          <span
            className={cn(
              "mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide",
              theme === "dark"
                ? "bg-amber-500/15 text-amber-300/90"
                : "bg-amber-100 text-amber-800",
            )}
          >
            Pending review
          </span>
        ) : null}
      </button>

      {referenceContext && lineReferences.length > 0 ? (
        <ReferenceChipList
          theme={theme}
          references={lineReferences}
          context={referenceContext}
          variant="line"
          className="ml-1 mr-[4.5rem] sm:mr-20"
        />
      ) : null}

      {referenceContext && highlightReferences.length > 0 ? (
        <ReferenceChipList
          theme={theme}
          references={highlightReferences}
          context={referenceContext}
          lineText={line.text}
          variant="highlight"
          className="ml-1 mr-[4.5rem] sm:mr-20"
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
            "battlerap-line-annotation-summary ml-1 w-full max-w-[calc(100%-4.5rem)] rounded-lg py-1 text-left text-xs font-medium transition-colors sm:max-w-[calc(100%-5rem)]",
            theme === "dark"
              ? "text-amber-300/90 hover:bg-amber-400/10 hover:text-amber-200"
              : "text-amber-800 hover:bg-amber-50 hover:text-amber-900",
          )}
        >
          {annotationSummary}
        </button>
      ) : null}

      {line.note && annotationCount === 0 ? (
        <LineNoteBlock theme={theme} note={line.note} className="mr-[4.5rem] sm:mr-20" />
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
          "battlerap-line-annotate-btn absolute top-2 right-10 size-9 rounded-xl sm:right-11",
          sidebarIconButton(theme),
          isAnnotating &&
            (theme === "dark" ? "bg-amber-400/15" : "bg-amber-100"),
        )}
      >
        <Highlighter className="size-4" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-active={isCorrecting ? "true" : undefined}
        aria-label={`Suggest correction for line at ${formatTimestamp(line.timestamp)}`}
        aria-expanded={isCorrecting}
        onClick={(event) => {
          event.stopPropagation();
          onToggleCorrection(line);
        }}
        className={cn(
          "battlerap-line-fix-btn absolute top-2 right-1 size-9 rounded-xl",
          sidebarIconButton(theme),
          isCorrecting &&
            (theme === "dark" ? "bg-white/10" : "bg-zinc-100"),
        )}
      >
        <PenLine className="size-4" />
      </Button>
    </div>
  );
}
