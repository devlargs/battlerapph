import { Type } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  buildSpeakerMetaMap,
  getSpeakerDisplayName,
} from '#/lib/battle-lyrics/lyrics-structure'
import type { BattleLyricsData } from '#/lib/battle-lyrics/types'

interface BattleLyricsPanelProps {
  lyricsData: BattleLyricsData
  plainVerseHtml?: string
  onSeek?: (seconds: number) => void
}

export function BattleLyricsPanel({
  lyricsData,
  plainVerseHtml,
  onSeek,
}: BattleLyricsPanelProps) {
  const { video } = lyricsData
  const [textSize, setTextSize] = useState(3)

  const speakerMetaMap = useMemo(() => buildSpeakerMetaMap(video), [video])

  const textSizeClasses = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl']
  const textClass = textSizeClasses[textSize - 1]

  if (!video.lines.length && plainVerseHtml) {
    return (
      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 sm:p-6 shadow-2xl">
        <div
          className="prose prose-invert prose-sm max-w-none font-serif italic text-gray-300 leading-relaxed [&_p]:mb-3"
          dangerouslySetInnerHTML={{ __html: plainVerseHtml }}
        />
      </div>
    )
  }

  if (!video.lines.length) {
    return (
      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-12 text-center text-white/40 font-mono text-xs uppercase shadow-2xl">
        No lyrics available yet.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-4 sm:p-5 shadow-2xl">
        <div className="space-y-1.5 max-w-xs">
          <div className="flex justify-between items-center text-[9px] font-mono text-[#888] uppercase">
            <span className="flex items-center gap-1 font-semibold">
              <Type className="w-3.5 h-3.5" /> Lyrics Size
            </span>
            <span>Level {textSize}</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={textSize}
            onChange={(e) => setTextSize(parseInt(e.target.value, 10))}
            className="w-full accent-accent bg-[#1c1c21] rounded-none h-1 cursor-pointer appearance-none"
          />
        </div>
      </div>

      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 sm:p-6 shadow-2xl">
        <div className="space-y-6 max-h-[70vh] overflow-y-auto">
          {video.lines.map((line, index) => {
            const speakerLabel = getSpeakerDisplayName(line.speaker, speakerMetaMap)
            const showSpeaker =
              index === 0 || video.lines[index - 1]?.speaker !== line.speaker

            const lineContent = (
              <span
                className={`font-serif ${textClass} text-gray-300 leading-relaxed italic ${
                  onSeek ? 'hover:text-white transition-colors' : ''
                }`}
              >
                {line.text}
              </span>
            )

            return (
              <div key={line.id}>
                {showSpeaker && speakerLabel ? (
                  <span className="font-mono text-[9px] text-accent font-black tracking-widest uppercase block mb-1">
                    [{speakerLabel}]
                  </span>
                ) : null}
                {onSeek ? (
                  <button
                    type="button"
                    onClick={() => onSeek(line.timestamp)}
                    className="text-left w-full cursor-pointer"
                  >
                    {lineContent}
                  </button>
                ) : (
                  <div className="text-left w-full">{lineContent}</div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {onSeek ? (
        <p className="font-mono text-[9px] text-gray-600 uppercase tracking-wider text-center">
          Tap a line to jump in the video · use Watch mode for synced lyrics
        </p>
      ) : null}
    </div>
  )
}
