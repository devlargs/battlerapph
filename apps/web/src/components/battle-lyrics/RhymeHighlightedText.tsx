import {
  buildRhymeHighlightSegments,
  getRhymeColorHex,
} from '#/lib/battle-lyrics/rhyme-tags'
import type { RhymeSyllable } from '#/lib/battle-lyrics/types'

interface RhymeHighlightedTextProps {
  text: string
  syllables: RhymeSyllable[] | undefined
  enabled: boolean
  className?: string
}

export function RhymeHighlightedText({
  text,
  syllables,
  enabled,
  className,
}: RhymeHighlightedTextProps) {
  if (!enabled || !syllables?.length) {
    return <span className={className}>{text}</span>
  }

  const segments = buildRhymeHighlightSegments(text, syllables)

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === 'plain') {
          return <span key={index}>{segment.text}</span>
        }

        const hex = getRhymeColorHex(segment.color)

        return (
          <span
            key={index}
            className="mx-px inline-block rounded-none px-0.5 font-semibold"
            style={{
              color: hex,
              backgroundColor: `color-mix(in oklab, ${hex} 20%, transparent)`,
              border: `1px solid ${hex}`,
            }}
          >
            {segment.text}
          </span>
        )
      })}
    </span>
  )
}
