import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { isSeekSettled, type PendingSeek } from '#/lib/watch-seek'

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          videoId: string
          width?: string | number
          height?: string | number
          playerVars?: Record<string, string | number>
          events?: {
            onReady?: (event: { target: YtPlayer }) => void
            onStateChange?: (event: { data: number; target: YtPlayer }) => void
          }
        },
      ) => YtPlayer
      PlayerState: {
        PLAYING: number
        PAUSED: number
        ENDED: number
      }
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

type YtPlayer = {
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  playVideo: () => void
  pauseVideo: () => void
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  destroy: () => void
}

let apiLoadPromise: Promise<void> | null = null

function loadYoutubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve()
  }

  if (window.YT?.Player) {
    return Promise.resolve()
  }

  if (apiLoadPromise) return apiLoadPromise

  apiLoadPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve()
    }

    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]')
    if (existing) return

    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    document.head.appendChild(script)
  })

  return apiLoadPromise
}

export function useYoutubePlayer(
  videoId: string,
  initialTime?: number,
  playWhenReady = false,
) {
  const reactId = useId()
  const containerIdRef = useRef(`yt-player-${reactId.replace(/:/g, '')}`)
  const playerRef = useRef<YtPlayer | null>(null)
  const subscribersRef = useRef(new Set<(time: number) => void>())
  const currentTimeRef = useRef(initialTime ?? 0)
  const pendingSeekRef = useRef<PendingSeek | null>(null)
  const [duration, setDuration] = useState(0)
  const durationRef = useRef(0)
  const playWhenReadyRef = useRef(playWhenReady)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isReady, setIsReady] = useState(false)

  const updateDuration = useCallback((next: number) => {
    if (next <= 0 || next === durationRef.current) return
    durationRef.current = next
    setDuration(next)
  }, [])

  const getCurrentTime = useCallback(() => currentTimeRef.current, [])

  const notifySubscribers = useCallback((time: number) => {
    currentTimeRef.current = time
    for (const callback of subscribersRef.current) {
      callback(time)
    }
  }, [])

  const subscribeToTimeUpdates = useCallback((callback: (time: number) => void) => {
    subscribersRef.current.add(callback)
    return () => {
      subscribersRef.current.delete(callback)
    }
  }, [])

  const seekTo = useCallback((seconds: number) => {
    pendingSeekRef.current = { seconds, startedAt: Date.now() }
    const player = playerRef.current
    if (typeof player?.seekTo === 'function') {
      player.seekTo(seconds, true)
      player.playVideo?.()
    }
    notifySubscribers(seconds)
  }, [notifySubscribers])

  const togglePlay = useCallback(() => {
    const player = playerRef.current
    if (typeof player?.getPlayerState !== 'function') return

    const state = player.getPlayerState()
    const playing = window.YT?.PlayerState.PLAYING
    if (state === playing) {
      player.pauseVideo?.()
      setIsPlaying(false)
    } else {
      player.playVideo?.()
      setIsPlaying(true)
    }
  }, [])

  const pause = useCallback(() => {
    const player = playerRef.current
    if (typeof player?.pauseVideo === 'function') player.pauseVideo()
    setIsPlaying(false)
  }, [])

  useEffect(() => {
    if (!videoId?.trim()) {
      setIsReady(false)
      return
    }

    let destroyed = false
    let pollTimer: ReturnType<typeof setInterval> | undefined

    void loadYoutubeIframeApi().then(() => {
      if (destroyed || !window.YT?.Player) return

      if (typeof playerRef.current?.destroy === 'function') playerRef.current.destroy()

      const player = new window.YT.Player(containerIdRef.current, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          ...(initialTime && initialTime > 0
            ? { start: Math.floor(initialTime) }
            : {}),
        },
        events: {
          onReady: (event) => {
            if (destroyed) return
            playerRef.current = event.target
            setIsReady(true)
            updateDuration(event.target.getDuration())
            const earlySeek = pendingSeekRef.current
            if (earlySeek) {
              pendingSeekRef.current = { ...earlySeek, startedAt: Date.now() }
              event.target.seekTo(earlySeek.seconds, true)
              event.target.playVideo()
            } else if (initialTime && initialTime > 0) {
              event.target.seekTo(initialTime, true)
              notifySubscribers(initialTime)
            }
            if (playWhenReadyRef.current) event.target.playVideo()
          },
          onStateChange: (event) => {
            if (destroyed) return
            const playing = event.data === window.YT?.PlayerState.PLAYING
            setIsPlaying(playing)
            if (event.data === window.YT?.PlayerState.ENDED) {
              setIsPlaying(false)
            }
          },
        },
      })

      playerRef.current = player as unknown as YtPlayer

      pollTimer = setInterval(() => {
        const p = playerRef.current
        if (!p?.getCurrentTime) return
        updateDuration(p.getDuration())
        const time = p.getCurrentTime()
        const pendingSeek = pendingSeekRef.current
        if (
          pendingSeek &&
          !isSeekSettled(pendingSeek, {
            time,
            playerState: p.getPlayerState?.(),
            now: Date.now(),
          })
        ) {
          return
        }
        pendingSeekRef.current = null
        notifySubscribers(time)
      }, 250)
    })

    return () => {
      destroyed = true
      if (pollTimer) clearInterval(pollTimer)
      if (typeof playerRef.current?.destroy === 'function') playerRef.current.destroy()
      playerRef.current = null
      pendingSeekRef.current = null
      setIsReady(false)
    }
  }, [videoId, initialTime, notifySubscribers, updateDuration])

  return {
    containerId: containerIdRef.current,
    duration,
    getCurrentTime,
    isPlaying,
    isReady,
    seekTo,
    togglePlay,
    pause,
    subscribeToTimeUpdates,
  }
}
