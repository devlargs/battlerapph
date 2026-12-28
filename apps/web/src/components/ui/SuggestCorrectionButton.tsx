import { PenLine } from 'lucide-react'

export const SECTION_ACTION_CLASS =
  'whitespace-nowrap font-display text-base font-semibold uppercase tracking-[0.04em] text-fg-muted underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:text-fg hover:decoration-accent'

export function SuggestCorrectionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${SECTION_ACTION_CLASS} inline-flex min-h-11 items-center gap-2 sm:min-h-0`}
    >
      <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
      Suggest a correction
    </button>
  )
}
