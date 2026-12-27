import type { LineCorrection } from '#/hooks/use-line-corrections'

const LABELS = {
  sending: null,
  pending: 'Pending review',
  failed: 'Not sent',
} as const

export function LineCorrectionNote({ correction }: { correction: LineCorrection | null }) {
  if (!correction) return null
  const label = LABELS[correction.status]

  return (
    <span className="line-fix-note" data-state={correction.status}>
      {correction.suggested ? (
        <span className="line-fix-text">
          <span lang="en" className="sr-only">
            Your correction:{' '}
          </span>
          {correction.suggested}
        </span>
      ) : null}
      {label ? (
        <span lang="en" className="line-fix-label">
          {label}
        </span>
      ) : null}
    </span>
  )
}
