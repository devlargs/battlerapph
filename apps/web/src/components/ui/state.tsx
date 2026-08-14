import type { ReactNode } from 'react'
import { AlertTriangle, SearchX } from 'lucide-react'

/**
 * The three list states, defined once so every route renders them identically.
 * Density-matched: skeletons mirror the row height of the list they replace.
 */

export function LoadingRows({
  rows = 6,
  height = 'h-14',
}: {
  rows?: number
  height?: string
}) {
  return (
    <div className="rows border-y border-line" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`flex items-center gap-4 px-3 ${height}`}>
          <div className="h-3 w-8 shrink-0 animate-pulse bg-surface-2" />
          <div
            className="h-3 animate-pulse bg-surface-2"
            style={{ width: `${58 - ((i * 7) % 26)}%` }}
          />
          <div className="ml-auto h-3 w-16 shrink-0 animate-pulse bg-surface-2" />
        </div>
      ))}
    </div>
  )
}

export function LoadingGrid({ items = 6 }: { items?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading…</span>
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="bg-surface p-4">
          <div className="aspect-video w-full animate-pulse bg-surface-2" />
          <div className="mt-3 h-3 w-20 animate-pulse bg-surface-2" />
          <div className="mt-2 h-4 w-3/4 animate-pulse bg-surface-2" />
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-start gap-3 border border-dashed border-line-strong bg-surface px-5 py-10">
      <SearchX className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
      <p className="text-base font-semibold text-fg">{title}</p>
      {hint ? (
        <p className="max-w-measure text-sm leading-normal text-fg-muted">{hint}</p>
      ) : null}
      {action}
    </div>
  )
}

export function ErrorState({
  title = 'Could not load this',
  message,
  onRetry,
}: {
  title?: string
  message?: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 border-l-2 border-destructive bg-destructive-soft px-5 py-6"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
        <p className="text-base font-semibold text-fg">{title}</p>
      </div>
      {message ? (
        <p className="max-w-measure break-words text-sm leading-normal text-fg-muted">
          {message}
        </p>
      ) : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="whitespace-nowrap border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}
