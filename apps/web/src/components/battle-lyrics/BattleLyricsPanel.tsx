import { Type } from 'lucide-react'
import { useMemo, useState } from 'react'

import { lineAnchorId } from '#/lib/battle-lyrics/line-anchor'
import { buildTranscriptOutline } from '#/lib/battle-lyrics/transcript-outline'
import type { BattleLyricsData, LyricLine } from '#/lib/battle-lyrics/types'

interface BattleLyricsPanelProps {
  lyricsData: BattleLyricsData
  plainVerseHtml?: string
  title?: string
  activeAnchor?: string | null
  onSeek?: (seconds: number) => void
}

const TEXT_SIZE_CLASSES = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl']

function formatStamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--'
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function TranscriptHeading({
  id,
  title,
  count,
}: {
  id: string
  title: string
  count?: number
}) {
  return (
    <div className="section-head">
      <h2 id={id}>{title}</h2>
      {count !== undefined ? (
        <span className="label text-fg-subtle">{count} bars</span>
      ) : null}
    </div>
  )
}

export function BattleLyricsPanel({
  lyricsData,
  plainVerseHtml,
  title = 'Lyrics & transcript',
  activeAnchor,
  onSeek,
}: BattleLyricsPanelProps) {
  const { video } = lyricsData
  const [textSize, setTextSize] = useState(3)
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null)

  const outline = useMemo(() => buildTranscriptOutline(video), [video])

  const textClass = TEXT_SIZE_CLASSES[textSize - 1]
  const highlighted = selectedAnchor ?? activeAnchor ?? null

  if (!video.lines.length && plainVerseHtml) {
    return (
      <section aria-labelledby="battle-transcript">
        <TranscriptHeading id="battle-transcript" title={title} />
        <div className="border border-line bg-surface p-5 sm:p-6">
          <div
            lang="fil"
            className="max-w-measure text-base leading-loose text-fg-muted [&_p+p]:mt-4"
            dangerouslySetInnerHTML={{ __html: plainVerseHtml }}
          />
        </div>
      </section>
    )
  }

  if (!video.lines.length) {
    return (
      <section aria-labelledby="battle-transcript">
        <TranscriptHeading id="battle-transcript" title={title} />
        <div className="border border-dashed border-line-strong bg-surface px-5 py-10 text-sm text-fg-subtle">
          No transcript available yet.
        </div>
      </section>
    )
  }

  const handleLineClick = (line: LyricLine) => {
    if (!onSeek) return
    if (typeof window !== 'undefined') {
      const selection = window.getSelection()
      if (selection && !selection.isCollapsed) return
    }
    setSelectedAnchor(lineAnchorId(line))
    onSeek(line.timestamp)
  }

  return (
    <section aria-labelledby="battle-transcript">
      <TranscriptHeading
        id="battle-transcript"
        title={title}
        count={outline.lineCount}
      />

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

      <div lang="fil" className="pt-2">
        {outline.rounds.map((round) => (
          <section
            key={round.key}
            id={round.key}
            aria-labelledby={round.headingId}
            className="scroll-mt-28"
          >
            <h3
              id={round.headingId}
              className="label mt-8 border-b border-line-strong pb-1.5 text-fg first:mt-0"
            >
              {round.heading}
            </h3>

            {round.verses.map((verse) => (
              <section
                key={verse.key}
                aria-labelledby={
                  verse.displayName ? `${verse.key}-heading` : undefined
                }
              >
                {verse.displayName ? (
                  <h4
                    id={`${verse.key}-heading`}
                    className="label mt-6 pb-1.5 text-accent"
                  >
                    {verse.displayName}
                  </h4>
                ) : null}

                <ol role="list" className="list-none">
                  {verse.lines.map((line) => {
                    const anchor = lineAnchorId(line)
                    const stamp = formatStamp(line.timestamp)

                    return (
                      <li
                        key={anchor}
                        id={anchor}
                        data-active={highlighted === anchor ? 'true' : undefined}
                        onClick={() => handleLineClick(line)}
                        className={`group -mx-2 flex scroll-mt-28 items-baseline gap-3 px-2 py-1 transition-colors duration-[--dur-fast] ease-out target:bg-accent-soft data-[active=true]:bg-accent-soft ${
                          onSeek ? 'cursor-pointer hover:bg-surface' : ''
                        }`}
                      >
                        <a
                          href={`#${anchor}`}
                          onClick={
                            onSeek ? () => onSeek(line.timestamp) : undefined
                          }
                          aria-label={`Play ${
                            verse.displayName ?? 'this line'
                          } from ${stamp}`}
                          className="tnum w-11 shrink-0 text-2xs text-fg-subtle transition-colors hover:text-accent focus-visible:text-accent"
                        >
                          {stamp}
                        </a>
                        <p
                          className={`max-w-measure ${textClass} leading-loose text-fg-muted transition-colors group-hover:text-fg`}
                        >
                          {line.text}
                        </p>
                      </li>
                    )
                  })}
                </ol>
              </section>
            ))}
          </section>
        ))}
      </div>

      {onSeek ? (
        <p className="mt-8 border-t border-line pt-4 text-2xs uppercase tracking-label text-fg-subtle">
          Watch mode gives you synced lyrics, rhyme highlighting and annotations.
        </p>
      ) : null}
    </section>
  )
}
