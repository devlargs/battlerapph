import { Fragment } from 'react'
import { Link } from '@tanstack/react-router'
import type { EventBattleEmcee, EventBattleSummary } from '@battlerapph/data'
import { hasRecordedResult, matchupLine, resultLine } from '#/lib/event-results'

function EmceeLink({ emcee, isWinner }: { emcee: EventBattleEmcee; isWinner: boolean }) {
  return (
    <Link
      to="/emcees/$emceeId"
      params={{ emceeId: emcee.slug ?? emcee._id }}
      className={`over-stretched wiki ${isWinner ? 'font-semibold text-fg' : ''}`}
    >
      {emcee.alias}
    </Link>
  )
}

export default function EventBattleLine({
  battle,
  resultsHidden,
  isRevealed,
}: {
  battle: EventBattleSummary
  resultsHidden: boolean
  isRevealed: boolean
}) {
  if (battle.emcees.length === 0) return null

  const showsResult = !resultsHidden && hasRecordedResult(battle)
  const { sides, separator } = showsResult ? resultLine(battle) : matchupLine(battle)

  return (
    <p
      className={`mt-1 text-sm leading-relaxed text-fg-muted ${showsResult && !isRevealed ? 'result-line' : ''}`}
    >
      {sides.map((side, sideIndex) => (
        <Fragment key={side[0]._id}>
          {sideIndex > 0 ? (separator === ',' ? ', ' : ` ${separator} `) : null}
          {side.map((emcee, index) => (
            <Fragment key={emcee._id}>
              {index > 0 ? ' & ' : null}
              <EmceeLink emcee={emcee} isWinner={showsResult && sideIndex === 0} />
            </Fragment>
          ))}
        </Fragment>
      ))}
    </p>
  )
}
