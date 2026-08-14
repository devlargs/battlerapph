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

function formatStamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--'
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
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
      <div className="border border-line bg-surface p-5 sm:p-6">
        <div
          className="max-w-measure text-base leading-loose text-fg-muted [&_p+p]:mt-4"
          dangerouslySetInnerHTML={{ __html: plainVerseHtml }}
        />
      </div>
    )
  }

  if (!video.lines.length) {
    return (
      <div className="border border-dashed border-line-strong bg-surface px-5 py-10 text-sm text-fg-subtle">
        No transcript available yet.
      </div>
    )
  }

  return (
    <div>
      {/* Reading controls */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line-strong bg-bg/95 py-3 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <label
            htmlFor="lyrics-size"
            className="label flex shrink-0 items-center gap-1.5 text-fg-subtle"
          >
            <Type className="h-3.5 w-3.5" aria-hidden="true" />
            Size
          </label>
          <input
            id="lyrics-size"
            type="range"
            min={1}
            max={5}
            value={textSize}
            onChange={(e) => setTextSize(parseInt(e.target.value, 10))}
            className="h-1 w-32 cursor-pointer appearance-none bg-surface-3 accent-accent"
          />
          <span className="tnum shrink-0 text-2xs text-fg-subtle">{textSize}/5</span>
        </div>

        {onSeek ? (
          <p className="label text-fg-subtle">Tap a line to jump</p>
        ) : null}
      </div>

      {/* Transcript */}
      <div className="pt-2">
        {video.lines.map((line, index) => {
          const speakerLabel = getSpeakerDisplayName(line.speaker, speakerMetaMap)
          const showSpeaker =
            index === 0 || video.lines[index - 1]?.speaker !== line.speaker

          const body = (
            <span
              className={`block max-w-measure ${textClass} leading-loose text-fg-muted transition-colors`}
            >
              {line.text}
            </span>
          )

          return (
            <div key={line.id}>
              {showSpeaker && speakerLabel ? (
                <p className="label mt-7 border-b border-line pb-1.5 text-accent first:mt-0">
                  {speakerLabel}
                </p>
              ) : null}

              {onSeek ? (
                <button
                  type="button"
                  onClick={() => onSeek(line.timestamp)}
                  className="group -mx-2 flex w-[calc(100%+1rem)] items-baseline gap-3 px-2 py-1 text-left transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
                >
                  <span className="tnum w-11 shrink-0 text-2xs text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {formatStamp(line.timestamp)}
                  </span>
                  <span className="min-w-0 flex-1 group-hover:[&>span]:text-fg">
                    {body}
                  </span>
                </button>
              ) : (
                <div className="py-1">{body}</div>
              )}
            </div>
          )
        })}
      </div>

      {onSeek ? (
        <p className="mt-8 border-t border-line pt-4 text-2xs uppercase tracking-label text-fg-subtle">
          Watch mode gives you synced lyrics, rhyme highlighting and annotations.
        </p>
      ) : null}
    </div>
  )
}
