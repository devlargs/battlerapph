import {
  buildRhymeHighlightSegments,
  getRhymeColorHex,
} from "#/lib/battle-lyrics/rhyme-tags";
import { cn } from "#/lib/utils";
import type { RhymeSyllable } from "#/types/watch/battle";

interface RhymeHighlightedTextProps {
  text: string;
  syllables: RhymeSyllable[] | undefined;
  enabled: boolean;
  className?: string;
}

export function RhymeHighlightedText({
  text,
  syllables,
  enabled,
  className,
}: RhymeHighlightedTextProps) {
  if (!enabled || !syllables?.length) {
    return <span className={className}>{text}</span>;
  }

  const segments = buildRhymeHighlightSegments(text, syllables);

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === "plain") {
          return <span key={index}>{segment.text}</span>;
        }

        const hex = getRhymeColorHex(segment.color);

        return (
          <span
            key={index}
            className={cn(
              "mx-px inline-block rounded-none px-0.5 font-semibold",
              "box-decoration-clone",
            )}
            style={{
              color: hex,
              backgroundColor: `color-mix(in oklab, ${hex} 20%, transparent)`,
              border: `1px solid ${hex}`,
            }}
          >
            {segment.text}
          </span>
        );
      })}
    </span>
  );
}
