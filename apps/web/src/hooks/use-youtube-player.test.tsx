// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { useYoutubePlayer } from './use-youtube-player'

type FakePlayer = {
  time: number
  state: number
  duration: number
  seekTo: ReturnType<typeof vi.fn>
  playVideo: ReturnType<typeof vi.fn>
  pauseVideo: ReturnType<typeof vi.fn>
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  destroy: ReturnType<typeof vi.fn>
}

let fakePlayer: FakePlayer

function installFakeYoutube() {
  fakePlayer = {
    time: 0,
    state: 1,
    duration: 0,
    seekTo: vi.fn((seconds: number) => {
      fakePlayer.time = seconds
    }),
    playVideo: vi.fn(),
    pauseVideo: vi.fn(),
    getCurrentTime: () => fakePlayer.time,
    getDuration: () => fakePlayer.duration,
    getPlayerState: () => fakePlayer.state,
    destroy: vi.fn(),
  }
  const Player = vi.fn(function (
    _id: string,
    options: { events?: { onReady?: (event: { target: FakePlayer }) => void } },
  ) {
    queueMicrotask(() => options.events?.onReady?.({ target: fakePlayer }))
    return fakePlayer
  })
  window.YT = {
    Player: Player as unknown as NonNullable<Window['YT']>['Player'],
    PlayerState: { PLAYING: 1, PAUSED: 2, ENDED: 0 },
  }
}

type Api = ReturnType<typeof useYoutubePlayer>

function renderPlayer() {
  const renders = { count: 0 }
  const api: { current: Api | null } = { current: null }
  function Harness() {
    renders.count += 1
    api.current = useYoutubePlayer('abc123')
    return <div id={api.current.containerId} />
  }
  render(<Harness />)
  return { renders, api }
}

async function flushReady() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  installFakeYoutube()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  delete window.YT
})

describe('useYoutubePlayer', () => {
  it('does not re-render the owner while the video plays', async () => {
    const { renders } = renderPlayer()
    await flushReady()
    fakePlayer.duration = 600
    act(() => {
      vi.advanceTimersByTime(250)
    })
    const settled = renders.count

    for (let tick = 1; tick <= 20; tick += 1) {
      fakePlayer.time = tick * 0.25
      act(() => {
        vi.advanceTimersByTime(250)
      })
    }

    expect(renders.count).toBe(settled)
  })

  it('exposes the duration once it is known', async () => {
    const { api } = renderPlayer()
    await flushReady()
    fakePlayer.duration = 600
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(api.current?.duration).toBe(600)
  })

  it('notifies subscribers on each tick and stops after unsubscribe', async () => {
    const { api } = renderPlayer()
    await flushReady()
    const listener = vi.fn()
    const unsubscribe = api.current!.subscribeToTimeUpdates(listener)

    fakePlayer.time = 12.5
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(listener).toHaveBeenLastCalledWith(12.5)
    expect(api.current!.getCurrentTime()).toBe(12.5)

    unsubscribe()
    listener.mockClear()
    fakePlayer.time = 13
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(listener).not.toHaveBeenCalled()
    expect(api.current!.getCurrentTime()).toBe(13)
  })

  it('seeks the video and tells subscribers the new time', async () => {
    const { api } = renderPlayer()
    await flushReady()
    const listener = vi.fn()
    api.current!.subscribeToTimeUpdates(listener)

    act(() => {
      api.current!.seekTo(42)
    })

    expect(fakePlayer.seekTo).toHaveBeenCalledWith(42, true)
    expect(fakePlayer.playVideo).toHaveBeenCalled()
    expect(listener).toHaveBeenCalledWith(42)
    expect(api.current!.getCurrentTime()).toBe(42)
  })

  it('ignores the old position the player reports until a jump arrives', async () => {
    const { api } = renderPlayer()
    await flushReady()
    fakePlayer.time = 971
    fakePlayer.state = 3
    fakePlayer.seekTo.mockImplementation(() => {})
    const listener = vi.fn()
    api.current!.subscribeToTimeUpdates(listener)

    act(() => {
      api.current!.seekTo(1395)
      vi.advanceTimersByTime(5000)
    })
    expect(listener).not.toHaveBeenCalledWith(971)
    expect(api.current!.getCurrentTime()).toBe(1395)

    fakePlayer.time = 1395.2
    fakePlayer.state = 1
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(listener).toHaveBeenLastCalledWith(1395.2)

    fakePlayer.time = 40
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(listener).toHaveBeenLastCalledWith(40)
  })

  it('trusts a steady player again when a jump never arrives', async () => {
    const { api } = renderPlayer()
    await flushReady()
    fakePlayer.time = 971
    fakePlayer.seekTo.mockImplementation(() => {})

    act(() => {
      api.current!.seekTo(1395)
      vi.advanceTimersByTime(3250)
    })
    expect(api.current!.getCurrentTime()).toBe(971)
  })

  it('applies a jump made before the player is ready', async () => {
    const { api } = renderPlayer()
    act(() => {
      api.current!.seekTo(42)
    })
    await flushReady()

    expect(fakePlayer.seekTo).toHaveBeenCalledWith(42, true)
    expect(fakePlayer.playVideo).toHaveBeenCalled()
    expect(api.current!.getCurrentTime()).toBe(42)
  })
})
