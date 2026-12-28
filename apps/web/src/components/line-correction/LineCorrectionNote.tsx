import type { LineCorrection } from '#/hooks/use-line-corrections'

const LABELS = {
  pending: 'Pending review',
  failed: 'Not sent',
} as const

export function LineCorrectionNote({ correction }: { correction: LineCorrection | null }) {
  if (!correction) return null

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
      <span lang="en" className="line-fix-label">
        {LABELS[correction.status]}
      </span>
    </span>
  )
}
