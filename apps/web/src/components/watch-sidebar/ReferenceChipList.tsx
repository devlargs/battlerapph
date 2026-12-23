import { ArrowUpRight, ExternalLink } from 'lucide-react'

import {
  formatReferenceChipLabel,
  isExternalReferenceHref,
  type ReferenceDisplayContext,
  resolveReferenceHref,
  type VerseReference,
} from '@battlerapph/data'
import { cn } from '#/lib/utils'
import type { Theme } from '#/hooks/watch/use-theme'

type ReferenceChipListProps = {
  theme: Theme
  references: VerseReference[]
  context: ReferenceDisplayContext
  lineText?: string
  className?: string
  variant?: 'line' | 'highlight' | 'verse-group'
}

function chipTone(variant: ReferenceChipListProps['variant']) {
  return variant === 'highlight'
    ? 'border-mc-1/40 bg-mc-1/10 text-mc-1'
    : 'border-line-strong bg-surface-2 text-fg-muted'
}

function linkChipClass(_theme: Theme, variant: ReferenceChipListProps['variant']) {
  return cn(
    chipTone(variant),
    'cursor-pointer transition-colors duration-[--dur-fast] ease-out',
    variant === 'highlight' ? 'hover:bg-mc-1/20' : 'hover:border-fg hover:text-fg',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
  )
}

function staticChipClass(_theme: Theme, variant: ReferenceChipListProps['variant']) {
  return chipTone(variant)
}

export function ReferenceChipList({
  theme,
  references,
  context,
  lineText,
  className,
  variant = 'line',
}: ReferenceChipListProps) {
  if (references.length === 0) {
    return null
  }

  return (
    <div className={cn('mt-1 flex flex-wrap gap-1.5', className)}>
      {references.map((reference) => {
        const label = formatReferenceChipLabel(reference, context, lineText)
        const href = resolveReferenceHref(reference, context)

        if (href) {
          const external = isExternalReferenceHref(href)

          return (
            <a
              key={reference.id}
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              title={label}
              className={cn(
                'inline-flex min-h-7 max-w-full items-center gap-1 rounded-none border px-2 py-0.5 text-xs font-medium leading-snug',
                linkChipClass(theme, variant),
              )}
            >
              <span className="truncate">{label}</span>
              {external ? (
                <ExternalLink className="size-3 shrink-0 opacity-80" aria-hidden />
              ) : (
                <ArrowUpRight className="size-3 shrink-0 opacity-80" aria-hidden />
              )}
            </a>
          )
        }

        return (
          <span
            key={reference.id}
            className={cn(
              'inline-flex min-h-7 max-w-full items-center rounded-none border px-2 py-0.5 text-xs font-medium leading-snug',
              staticChipClass(theme, variant),
            )}
            title={label}
          >
            <span className="truncate">{label}</span>
          </span>
        )
      })}
    </div>
  )
}
