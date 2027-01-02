// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { BattleContext } from '#/types/watch/battle-context'
import type { BattleVideo } from '#/types/watch/battle'
import { WatchLyricsSidebar } from './LyricsSidebar'

const video = {
  title: 'Poison13 vs Keelan',
  artists: ['Poison13', 'Keelan'],
  verseGroups: [],
  lines: [
    { id: 1, timestamp: 158, roundNumber: 1, speaker: 'Poison13', text: 'one' },
    { id: 2, timestamp: 165, roundNumber: 1, speaker: 'Poison13', text: 'two' },
    { id: 3, timestamp: 400, roundNumber: 1, speaker: 'Keelan', text: 'three' },
  ],
} as unknown as BattleVideo

const context = { battleId: 'battle_1', slug: 'poison13-vs-keelan' } as unknown as BattleContext

let lineInView = true
const scrolledTo: (string | undefined)[] = []

class FakeIntersectionObserver {
  constructor(private callback: IntersectionObserverCallback) {}
  observe() {
    this.callback(
      [{ isIntersecting: lineInView } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    )
  }
  disconnect() {}
}

function openWatchMode({ time, isPlaying = true }: { time: number; isPlaying?: boolean }) {
  const onSeek = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WatchLyricsSidebar
        video={video}
        voiceOutcomes={[null, null]}
        context={context}
        videoSlot={null}
        onBack={vi.fn()}
        onSeek={onSeek}
        onOpenBattle={vi.fn()}
        getCurrentTime={() => time}
        subscribeToTimeUpdates={() => () => {}}
        isVideoPlaying={isPlaying}
      />
    </QueryClientProvider>,
  )
  act(() => vi.advanceTimersByTime(400))
  return onSeek
}

const findButton = () => screen.queryByRole('button', { name: /jump to verse/i })

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  lineInView = true
  scrolledTo.length = 0
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('CSS', { escape: (value: string) => value })
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  Element.prototype.scrollIntoView = function (this: HTMLElement) {
    scrolledTo.push(this.dataset.lineId)
  }
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Jump to verse', () => {
  it('returns to the line being said without moving the video', () => {
    lineInView = false
    const onSeek = openWatchMode({ time: 166 })
    expect(findButton()?.textContent).toContain('2:45')

    scrolledTo.length = 0
    fireEvent.click(findButton()!)
    expect(scrolledTo).toEqual(['2'])
    expect(onSeek).not.toHaveBeenCalled()
  })

  it('is hidden while the line being said is in view', () => {
    openWatchMode({ time: 166 })
    expect(findButton()).toBeNull()
  })

  it('is hidden while the video is paused', () => {
    lineInView = false
    openWatchMode({ time: 166, isPlaying: false })
    expect(findButton()).toBeNull()
  })

  it('skips the intro to the first verse', () => {
    const onSeek = openWatchMode({ time: 10 })
    expect(findButton()?.textContent).toContain('2:38')

    fireEvent.click(findButton()!)
    expect(onSeek).toHaveBeenCalledWith(158)
    expect(scrolledTo).toContain('1')
  })

  it('skips a long break to the next verse', () => {
    const onSeek = openWatchMode({ time: 200 })
    expect(findButton()?.textContent).toContain('6:40')

    fireEvent.click(findButton()!)
    expect(onSeek).toHaveBeenCalledWith(400)
    expect(scrolledTo).toContain('3')
  })

  it('returns to the line being said when scrolled away during a break', () => {
    lineInView = false
    const onSeek = openWatchMode({ time: 200 })
    expect(findButton()?.textContent).toContain('2:45')

    fireEvent.click(findButton()!)
    expect(onSeek).not.toHaveBeenCalled()
  })

  it('works in plain view', async () => {
    localStorage.setItem('battlerap-lyrics-view-mode', JSON.stringify('plain'))
    lineInView = false
    openWatchMode({ time: 166 })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400)
    })
    expect(document.querySelector('.wline')).toBeNull()

    scrolledTo.length = 0
    fireEvent.click(findButton()!)
    expect(scrolledTo).toEqual(['2'])
  })
})
