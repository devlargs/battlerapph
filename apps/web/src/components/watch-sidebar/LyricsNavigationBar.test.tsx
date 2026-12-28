// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { BattleVideo } from '#/types/watch/battle'
import { LyricsNavigationBar } from './LyricsNavigationBar'

const video = {
  artists: ['Poison13', 'Keelan'],
  lines: [
    { id: 0, timestamp: 273, roundNumber: 1, speaker: 'Poison13', text: 'one' },
    { id: 1, timestamp: 400, roundNumber: 1, speaker: 'Keelan', text: 'two' },
  ],
} as unknown as BattleVideo

function renderAt(activeIndex: number | null) {
  render(
    <LyricsNavigationBar
      theme="dark"
      video={video}
      activeIndex={activeIndex}
      mcFilter="all"
      onJumpToLine={vi.fn()}
    />,
  )
  return {
    round: screen.getByRole('button', { name: 'R1' }),
    speaker: screen.getByRole('button', { name: 'Poison13' }),
  }
}

afterEach(cleanup)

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
})
