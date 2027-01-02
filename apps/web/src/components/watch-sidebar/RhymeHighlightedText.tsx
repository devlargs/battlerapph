import type { CSSProperties } from "react";

import { buildRhymeHighlightSegments, getRhymeColorHex } from '@battlerapph/data'
import { rhymeMarkDelays, type SpokenLine } from "#/lib/rhyme-marker";
import { cn } from "#/lib/utils";
import type { RhymeSyllable } from "#/types/watch/battle";

interface RhymeHighlightedTextProps {
  text: string;
  syllables: RhymeSyllable[] | undefined;
  enabled: boolean;
  spoken?: SpokenLine;
  className?: string;
}

export function RhymeHighlightedText({
  text,
  syllables,
  enabled,
  spoken,
  className,
}: RhymeHighlightedTextProps) {
  if (!enabled || !syllables?.length) {
    return <span className={className}>{text}</span>;
  }

  const segments = buildRhymeHighlightSegments(text, syllables);
  const markDelays = spoken ? rhymeMarkDelays(segments, spoken) : [];

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === "plain") {
          return <span key={index}>{segment.text}</span>;
        }

        const color = getRhymeColorHex(segment.color);
        const markDelay = markDelays[index] ?? null;

        return (
          <span
            key={index}
            data-marked={markDelay === null ? undefined : ""}
            className={cn(
              "rhyme-mark",
              "rounded-none px-[0.08em] font-semibold",
              "box-decoration-clone",
            )}
            style={
              {
                "--mark": color,
                transitionDelay: markDelay ? `${markDelay}ms` : undefined,
              } as CSSProperties
            }
          >
            {segment.text}
          </span>
        );
      })}
    </span>
  );
}
