import type { ReactNode } from "react";

import { LineCorrectionNote } from "#/components/line-correction/LineCorrectionNote";
import { LineCorrectionSpinner } from "#/components/watch-sidebar/LineCorrectionButton";
import type { LineCorrection } from "#/hooks/use-line-corrections";
import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { LineNoteBlock } from "#/components/watch-sidebar/LineNoteBlock";
import { RhymeHighlightedText } from "#/components/watch-sidebar/RhymeHighlightedText";
import { lineDistanceStep } from "#/lib/line-action-target";
import { sidebarSubtleText } from "#/lib/watch-sidebar/sidebar-theme";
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
  mcIndex: number | null;
  isAnnotating: boolean;
  editor: ReactNode;
  correction: LineCorrection | null;
  annotationCount: number;
  rhymeSyllables?: RhymeSyllable[];
  showRhymeHighlights: boolean;
  lineReferences?: VerseReference[];
  highlightReferences?: VerseReference[];
  referenceContext?: ReferenceDisplayContext;
  lineRef: (el: HTMLElement | null) => void;
  onSeek: (timestamp: number) => void;
  onToggleAnnotation: (line: LyricLine) => void;
}

export function LyricLineRow({
  theme,
  line,
  index,
  activeIndex,
  mcIndex,
  isAnnotating,
  editor,
  correction,
  annotationCount,
  rhymeSyllables,
  showRhymeHighlights,
  lineReferences = [],
  highlightReferences = [],
  referenceContext,
  lineRef,
  onSeek,
  onToggleAnnotation,
}: LyricLineRowProps) {
  const isActive = !editor && activeIndex !== null && index === activeIndex;
  const distance = lineDistanceStep(index, activeIndex);

  const isPast = activeIndex !== null && index < activeIndex;
  const ring = isAnnotating ? "note" : undefined;

  const annotationSummary =
    annotationCount === 1
      ? "1 annotation for this line"
      : `${annotationCount} annotations for this line`;

  if (isRoundMarker(line.text)) {
    return (
      <div className="relative">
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
    <div
      data-line-id={line.id}
      data-active={isActive ? "" : undefined}
      data-past={isPast ? "" : undefined}
      data-d={isActive ? undefined : distance}
      data-mc={isActive && mcIndex !== null ? mcIndex : undefined}
      data-ring={ring}
      data-noted={annotationCount > 0 ? "" : undefined}
      className="wline"
    >
      {editor ? (
        <div ref={lineRef} className="wline-edit">
          <span className="wline-time">{formatTimestamp(line.timestamp)}</span>
          {editor}
        </div>
      ) : (
        <button
          ref={lineRef}
          type="button"
          data-line-seek=""
          onClick={() => onSeek(line.timestamp)}
          className="wline-seek"
        >
          <span className="wline-time">{formatTimestamp(line.timestamp)}</span>
          <span className="wline-text">
            <RhymeHighlightedText
              text={line.text}
              syllables={rhymeSyllables}
              enabled={showRhymeHighlights}
            />
          </span>
          <LineCorrectionNote correction={correction} />
        </button>
      )}

      {correction?.status === "sending" ? <LineCorrectionSpinner plain={false} /> : null}

      {referenceContext && lineReferences.length > 0 ? (
        <ReferenceChipList
          theme={theme}
          references={lineReferences}
          context={referenceContext}
          variant="line"
          className="wline-aside"
        />
      ) : null}

      {referenceContext && highlightReferences.length > 0 ? (
        <ReferenceChipList
          theme={theme}
          references={highlightReferences}
          context={referenceContext}
          lineText={line.text}
          variant="highlight"
          className="wline-aside"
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
        <LineNoteBlock theme={theme} note={line.note} className="wline-aside" />
      ) : null}
    </div>
  );
}
