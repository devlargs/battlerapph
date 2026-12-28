import { Trophy } from 'lucide-react'
import type { BattleOutcome } from '#/lib/battle-outcomes'

const BANNER_CLASS =
  'flex min-h-9 items-center gap-2 px-4 font-display text-lg font-bold uppercase leading-none tracking-[0.04em]'

export function OutcomeBanner({
  outcome,
  resultsHidden,
  isRevealed,
  score = null,
}: {
  outcome: BattleOutcome | null
  resultsHidden: boolean
  isRevealed: boolean
  score?: string | null
}) {
  if (!outcome) return null
  if (resultsHidden) {
    return <p className={`${BANNER_CLASS} bg-surface-2 text-fg-muted`}>Result hidden</p>
  }
  const untilHydrated = isRevealed ? '' : 'result-line'
  if (outcome === 'lost') {
    return <p className={`${BANNER_CLASS} ${untilHydrated} bg-surface-2 text-fg-muted`}>Lost</p>
  }
  return (
    <p className={`${BANNER_CLASS} ${untilHydrated} bg-accent text-accent-fg`}>
      <Trophy className="h-5 w-5 shrink-0" aria-hidden="true" />
      Winner{' '}
      {score ? (
        <span className="ml-auto flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-sm">Judges</span>{' '}
          <span className="tabular-nums">{score}</span>
        </span>
      ) : null}
    </p>
  )
}
