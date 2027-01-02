// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { BattleContext } from '#/types/watch/battle-context'
import type { BattleVideo } from '#/types/watch/battle'
import { WatchLyricsSidebar } from './LyricsSidebar'

const video = {
  title: 'GL vs Vitrum',
  artists: ['GL', 'Vitrum'],
  verseGroups: [
    { id: 'own', roundNumber: 1, speaker: 'GL', startLineId: 1, endLineId: 1, label: 'Own scheme' },
  ],
  lines: [
    { id: 1, timestamp: 165.5, roundNumber: 1, speaker: 'GL', text: 'one' },
    { id: 2, timestamp: 400, roundNumber: 1, speaker: 'Vitrum', text: 'buwan at taon' },
  ],
  references: [
    {
      id: 'r1', scope: 'highlight', kind: 'highlight-verse-group', lineId: 2, start: 0, end: 5,
      targetVerseGroupId: 'mhot', linkBattleId: 'btl_mhot', targetBattleSlug: 'mhot-vs-onaks',
      linkBattleName: 'Mhot vs Onaks', targetLineText: '12 month bars', targetTimestamp: 1101,
    },
    { id: 'r2', scope: 'line', kind: 'line-verse-group', lineId: 2, targetVerseGroupId: 'own', linkBattleId: 'btl_gl' },
  ],
} as unknown as BattleVideo

const context = { battleId: 'btl_gl', slug: 'gl-vs-vitrum' } as unknown as BattleContext

function openWatchMode() {
  const onSeek = vi.fn()
  const onOpenBattle = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WatchLyricsSidebar
        video={video}
        voiceOutcomes={[null, null]}
        context={context}
        videoSlot={null}
        onBack={vi.fn()}
        onSeek={onSeek}
        onOpenBattle={onOpenBattle}
        getCurrentTime={() => 401}
        subscribeToTimeUpdates={() => () => {}}
        isVideoPlaying
      />
    </QueryClientProvider>,
  )
  return { onSeek, onOpenBattle }
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('CSS', { escape: (value: string) => value })
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  Element.prototype.scrollIntoView = () => {}
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Verse group chips', () => {
  it('open the group of another battle in the same tab', () => {
    const { onSeek, onOpenBattle } = openWatchMode()
    const chip = screen.getByRole('link', { name: 'buwan · 12 month bars · Mhot vs Onaks' })
    expect(chip.getAttribute('href')).toBe('/battles/mhot-vs-onaks/watch?t=1101')
    expect(chip.hasAttribute('target')).toBe(false)

    expect(fireEvent.click(chip)).toBe(false)
    expect(onOpenBattle).toHaveBeenCalledWith('mhot-vs-onaks', 1101)
    expect(onSeek).not.toHaveBeenCalled()
  })

  it('leave a new-tab click to the browser', () => {
    const { onOpenBattle } = openWatchMode()
    const chip = screen.getByRole('link', { name: /12 month bars/ })
    chip.addEventListener('click', (event) => event.preventDefault())
    fireEvent.click(chip, { metaKey: true })
    expect(onOpenBattle).not.toHaveBeenCalled()
  })

  it('play a group of the same battle in place', () => {
    const { onSeek, onOpenBattle } = openWatchMode()
    fireEvent.click(screen.getByRole('link', { name: 'References verse group · Own scheme' }))
    expect(onSeek).toHaveBeenCalledWith(165.5)
    expect(onOpenBattle).not.toHaveBeenCalled()
  })

  it('turn off an emcee filter that hides the group', async () => {
    localStorage.setItem('battlerap-mc-filter', '1')
    const { onSeek } = openWatchMode()
    await vi.waitFor(() => expect(screen.queryByText('one')).toBeNull())

    fireEvent.click(screen.getByRole('link', { name: /Own scheme/ }))
    expect(screen.getByText('one')).toBeTruthy()
    expect(onSeek).toHaveBeenLastCalledWith(165.5)
  })
})
