import { ArrowUpRight, ExternalLink } from 'lucide-react'

import {
  formatReferenceChipLabel,
  isExternalReferenceHref,
  resolveReferenceHref,
  type ReferenceDisplayContext,
} from '#/lib/battle-lyrics/references'
import type { VerseReference } from '#/lib/battle-lyrics/types'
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

function linkChipClass(theme: Theme, variant: ReferenceChipListProps['variant']) {
  const base =
    variant === 'highlight'
      ? theme === 'dark'
        ? 'bg-amber-400/12 text-amber-200/90 hover:bg-amber-400/20'
        : 'bg-amber-100 text-amber-900 hover:bg-amber-200/80'
      : variant === 'verse-group'
        ? theme === 'dark'
          ? 'bg-orange-400/12 text-orange-200/90 hover:bg-orange-400/20'
          : 'bg-orange-100 text-orange-900 hover:bg-orange-200/80'
        : theme === 'dark'
          ? 'bg-orange-400/12 text-orange-200/90 hover:bg-orange-400/20'
          : 'bg-orange-100 text-orange-900 hover:bg-orange-200/80'

  return cn(
    base,
    'cursor-pointer underline decoration-current/45 underline-offset-[3px] transition-colors',
    'hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
    theme === 'dark' ? 'focus-visible:outline-amber-200/60' : 'focus-visible:outline-amber-700/50',
  )
}

function staticChipClass(theme: Theme, variant: ReferenceChipListProps['variant']) {
  if (variant === 'highlight') {
    return theme === 'dark'
      ? 'bg-amber-400/12 text-amber-200/90'
      : 'bg-amber-100 text-amber-900'
  }

  if (variant === 'verse-group') {
    return theme === 'dark'
      ? 'bg-orange-400/12 text-orange-200/90'
      : 'bg-orange-100 text-orange-900'
  }

  return theme === 'dark'
    ? 'bg-orange-400/12 text-orange-200/90'
    : 'bg-orange-100 text-orange-900'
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
    <div className={cn('flex flex-wrap gap-1.5', className)}>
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
                'inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold leading-snug sm:text-xs',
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
              'inline-flex max-w-full rounded-full px-2.5 py-1 text-[0.68rem] font-semibold leading-snug sm:text-xs',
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
