// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { OutcomeBanner } from './OutcomeBanner'

afterEach(cleanup)

describe('OutcomeBanner', () => {
  it('names the winner and the loser in words', () => {
    render(
      <>
        <OutcomeBanner outcome="won" resultsHidden={false} isRevealed={false} />
        <OutcomeBanner outcome="lost" resultsHidden={false} isRevealed={false} />
      </>,
    )
    expect(screen.getByText('Winner').classList).toContain('result-line')
    expect(screen.getByText('Lost').classList).toContain('result-line')
  })

  it('gives nothing away while results are hidden', () => {
    const won = render(<OutcomeBanner outcome="won" resultsHidden isRevealed={false} />)
    const lost = render(<OutcomeBanner outcome="lost" resultsHidden isRevealed={false} />)
    expect(won.container.textContent).toBe('Result hidden')
    expect(won.container.innerHTML).toBe(lost.container.innerHTML)
  })

  it('shows the result once revealed, even with results hidden site-wide', () => {
    render(<OutcomeBanner outcome="won" resultsHidden={false} isRevealed />)
    expect(screen.getByText('Winner').classList).not.toContain('result-line')
  })

  it('adds the judges score to the winner only', () => {
    const won = render(<OutcomeBanner outcome="won" resultsHidden={false} isRevealed={false} score="6-1" />)
    const lost = render(<OutcomeBanner outcome="lost" resultsHidden={false} isRevealed={false} score="6-1" />)
    const hidden = render(<OutcomeBanner outcome="won" resultsHidden isRevealed={false} score="6-1" />)
    expect(won.container.textContent).toBe('Winner Judges 6-1')
    expect(lost.container.textContent).toBe('Lost')
    expect(hidden.container.textContent).toBe('Result hidden')
  })

  it('shows nothing without a result', () => {
    const { container } = render(
      <OutcomeBanner outcome={null} resultsHidden isRevealed={false} />,
    )
    expect(container.innerHTML).toBe('')
  })
})
