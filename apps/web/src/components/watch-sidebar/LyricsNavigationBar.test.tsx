// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { VoiceOutcome } from '@battlerapph/data'
import type { BattleVideo } from '#/types/watch/battle'
import { LyricsNavigationBar } from './LyricsNavigationBar'

const video = {
  artists: ['Poison13', 'Keelan'],
  lines: [
    { id: 0, timestamp: 273, roundNumber: 1, speaker: 'Poison13', text: 'one' },
    { id: 1, timestamp: 400, roundNumber: 1, speaker: 'Keelan', text: 'two' },
  ],
} as unknown as BattleVideo

function renderAt(
  activeIndex: number | null,
  voiceOutcomes: (VoiceOutcome | null)[] = ['won', 'lost'],
) {
  render(
    <LyricsNavigationBar
      theme="dark"
      video={video}
      voiceOutcomes={voiceOutcomes}
      activeIndex={activeIndex}
      mcFilter="all"
      onJumpToLine={vi.fn()}
    />,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Expand navigation' }))
  return {
    round: screen.getByRole('button', { name: 'R1' }),
    speaker: screen.getByRole('button', { name: 'Poison13' }),
    opponent: screen.getByRole('button', { name: 'Keelan' }),
  }
}

function stubRowWidth({ content, visible }: { content: number; visible: number }) {
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(content)
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(visible)
}

const scrollBy = vi.fn()

beforeEach(() => {
  localStorage.clear()
  scrollBy.mockClear()
  Element.prototype.scrollBy = scrollBy
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('LyricsNavigationBar', () => {
  it('marks nothing as current before the first line', () => {
    const { round, speaker } = renderAt(null)
    expect(round.className).not.toContain('bg-accent')
    expect(speaker.className).not.toContain('bg-mc-1/15')
  })

  it('marks the round and emcee once the first line starts', () => {
    const { round, speaker } = renderAt(0)
    expect(round.className).toContain('bg-accent')
    expect(speaker.className).toContain('bg-mc-1/15')
  })

  it('colours the winner blue and the loser red when the winner is listed second', () => {
    const { speaker, opponent } = renderAt(0, ['lost', 'won'])
    expect(speaker.className).toContain('text-mc-2')
    expect(opponent.className).toContain('text-mc-1')
  })

  it('uses neutral colours without a result', () => {
    const { speaker, opponent } = renderAt(0, [null, null])
    expect(`${speaker.className} ${opponent.className}`).not.toMatch(/mc-\d/)
  })

  it('has no speaker buttons when every name fits', () => {
    stubRowWidth({ content: 300, visible: 300 })
    renderAt(null)
    expect(screen.queryByRole('button', { name: 'Next speakers' })).toBeNull()
  })

  it('moves along the names that do not fit', () => {
    stubRowWidth({ content: 900, visible: 300 })
    renderAt(null)
    const previous = screen.getByRole<HTMLButtonElement>('button', { name: 'Previous speakers' })
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Next speakers' })
    expect(previous.disabled).toBe(true)

    fireEvent.click(next)
    expect(scrollBy).toHaveBeenCalledWith({ left: 225, behavior: 'smooth' })

    const row = document.querySelector('.battlerap-lyrics-nav-timeline')!
    row.scrollLeft = 600
    fireEvent.scroll(row)
    expect(previous.disabled).toBe(false)
    expect(next.disabled).toBe(true)
  })
})
