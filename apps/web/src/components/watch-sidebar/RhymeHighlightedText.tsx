import { buildRhymeHighlightSegments, getRhymeColorHex } from '@battlerapph/data'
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

        const color = getRhymeColorHex(segment.color);

        return (
          <span
            key={index}
            className={cn(
              "rounded-none px-[0.08em] font-semibold",
              "box-decoration-clone",
            )}
            style={{
              color,
              backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)`,
              boxShadow: `inset 0 -0.12em 0 ${color}`,
            }}
          >
            {segment.text}
          </span>
        );
      })}
    </span>
  );
}
