// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { BattleOutcome } from '#/lib/battle-outcomes'
import { OutcomeBar } from './OutcomeBar'

afterEach(cleanup)

function barHtml(outcome: BattleOutcome | null, resultsHidden = false, isRevealed = false) {
  return render(
    <OutcomeBar outcome={outcome} resultsHidden={resultsHidden} isRevealed={isRevealed} />,
  ).container.innerHTML
}

describe('OutcomeBar', () => {
  it('is blue for the winner and red for the loser', () => {
    expect(barHtml('won')).toContain('bg-mc-1')
    expect(barHtml('lost')).toContain('bg-mc-2')
  })

  it('is the same neutral bar without a result and while results are hidden', () => {
    const neutral = barHtml(null)
    expect(neutral).not.toContain('bg-mc-')
    expect(barHtml('won', true)).toBe(neutral)
    expect(barHtml('lost', true)).toBe(neutral)
  })

  it('keeps the colour hidden while the page loads until results are revealed', () => {
    expect(barHtml('won')).toContain('result-line')
    expect(barHtml('won', false, true)).not.toContain('result-line')
  })
})
