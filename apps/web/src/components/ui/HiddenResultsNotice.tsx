import { Eye, EyeOff } from 'lucide-react'

export function HiddenResultsNotice({
  onReveal,
  className = 'mb-4',
}: {
  onReveal: () => void
  className?: string
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border border-line bg-surface bg-[image:var(--hatch)] px-4 py-3 ${className}`}
    >
      <p className="flex items-center gap-2 text-sm text-fg">
        <EyeOff className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
        Results are hidden.
      </p>
      <button
        type="button"
        onClick={onReveal}
        className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
      >
        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        Reveal results
      </button>
    </div>
  )
}
