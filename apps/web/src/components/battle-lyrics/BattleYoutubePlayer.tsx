import { Pause, Play, RefreshCw } from 'lucide-react'

import { formatTimestamp } from '#/lib/battle-lyrics/lyrics'

export interface BattleYoutubePlayerControls {
  containerId: string
  currentTime: number
  duration: number
  isPlaying: boolean
  isReady: boolean
  seekTo: (seconds: number) => void
  togglePlay: () => void
  pause: () => void
}

interface BattleYoutubePlayerProps {
  player: BattleYoutubePlayerControls
}

export function BattleYoutubePlayer({ player }: BattleYoutubePlayerProps) {
  const {
    containerId,
    currentTime,
    duration,
    isPlaying,
    isReady,
    seekTo,
    togglePlay,
    pause,
  } = player

  const totalDuration = duration > 0 ? duration : Math.max(currentTime + 30, 120)

  return (
    <div className="keep-dark relative overflow-hidden border border-line">
      <div className="relative aspect-video w-full bg-bg-inset">
        <div id={containerId} className="w-full h-full absolute top-0 left-0" />
        {!isReady ? (
          <div role="status" className="label absolute inset-0 flex items-center justify-center text-fg-subtle">
            Loading player…
          </div>
        ) : null}
      </div>

      <div className="relative space-y-3 border-t border-line bg-bg p-4">
        <div className="flex items-center justify-between">
          <span className="label border border-accent-line bg-accent-soft px-2 py-1 text-accent">
            Synced
          </span>
          <span className="tnum text-2xs text-fg-muted">
            {formatTimestamp(currentTime)} / {formatTimestamp(totalDuration)}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={totalDuration}
          value={currentTime}
          onChange={(e) => seekTo(parseInt(e.target.value, 10))}
          aria-label="Seek"
          className="h-1.5 w-full cursor-pointer appearance-none bg-surface-3 accent-accent"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="bg-accent p-2 text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
            </button>
            <span className="label text-fg-subtle">
              {isPlaying ? 'Playing — lyrics follow video' : 'Click lyrics to seek'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              seekTo(0)
              pause()
            }}
            className="p-1.5 text-fg-subtle transition-colors hover:text-accent"
            title="Rewind to start"
            aria-label="Rewind to start"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
