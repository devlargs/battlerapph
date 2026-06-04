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
    <div className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden shadow-2xl relative">
      <div className="aspect-video bg-black w-full relative">
        <div id={containerId} className="w-full h-full absolute top-0 left-0" />
        {!isReady ? (
          <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-gray-500 uppercase tracking-widest">
            Loading player…
          </div>
        ) : null}
      </div>

      <div className="p-4 bg-black/55 border-t border-white/10 space-y-3 relative">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] bg-accent/10 text-accent border border-accent/25 px-2 py-0.5 rounded-none uppercase font-bold tracking-widest">
            Synced Playback
          </span>
          <span className="font-mono text-[10px] text-gray-400 font-bold uppercase">
            {formatTimestamp(currentTime)} / {formatTimestamp(totalDuration)}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={totalDuration}
          value={currentTime}
          onChange={(e) => seekTo(parseInt(e.target.value, 10))}
          className="w-full accent-accent bg-[#1c1c21] rounded-none h-1.5 cursor-pointer appearance-none"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="p-2 bg-accent hover:bg-accent/90 text-black font-bold rounded-none transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-black" />
              ) : (
                <Play className="w-4 h-4 text-black fill-current" />
              )}
            </button>
            <span className="font-mono text-[9px] uppercase tracking-wider text-gray-400">
              {isPlaying ? 'Playing — lyrics follow video' : 'Click lyrics to seek'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              seekTo(0)
              pause()
            }}
            className="p-1.5 text-gray-500 hover:text-accent transition-colors cursor-pointer"
            title="Rewind to start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
