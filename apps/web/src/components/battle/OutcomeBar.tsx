import type { BattleOutcome } from '#/lib/battle-outcomes'

const OUTCOME_COLOR: Record<BattleOutcome, string> = {
  won: 'bg-mc-1',
  lost: 'bg-mc-2',
}

export function OutcomeBar({
  outcome,
  resultsHidden,
  isRevealed,
}: {
  outcome: BattleOutcome | null
  resultsHidden: boolean
  isRevealed: boolean
}) {
  return (
    <span className="absolute inset-x-0 top-0 h-[3px] bg-line-strong" aria-hidden="true">
      {outcome && !resultsHidden ? (
        <span
          className={`block h-full ${OUTCOME_COLOR[outcome]} ${isRevealed ? '' : 'result-line'}`}
        />
      ) : null}
    </span>
  )
}
