import {
  buildRhymeHighlightSegments,
  getRhymeColorHex,
  type RhymeSyllable,
} from '@battlerapph/data'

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
            className="px-px font-semibold"
            style={{
              color: hex,
              backgroundColor: `color-mix(in oklab, ${hex} 14%, transparent)`,
              boxShadow: `inset 0 -2px 0 ${hex}`,
            }}
          >
            {segment.text}
          </span>
        )
      })}
    </span>
  )
}
