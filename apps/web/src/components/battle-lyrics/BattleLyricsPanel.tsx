import { PenLine, Type } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  type BattleLyricsData,
  buildTranscriptOutline,
  lineAnchorId,
  type LyricLine,
} from '@battlerapph/data'
import { formatTimestamp } from '@battlerapph/utils'
import { LineCorrectionDrawer } from '#/components/battle-lyrics/LineCorrectionDrawer'
import { useLineCorrections } from '#/hooks/use-line-corrections'

interface BattleLyricsPanelProps {
  battleId: string
  lyricsData: BattleLyricsData
  plainVerseHtml?: string
  title?: string
  activeAnchor?: string | null
  onSeek?: (seconds: number) => void
}

const TEXT_SIZE_CLASSES = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl']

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
        <span className="text-sm text-fg-subtle">
          <span className="score text-xl text-fg">{count}</span> bars
        </span>
      ) : null}
    </div>
  )
}

export function BattleLyricsPanel({
  battleId,
  lyricsData,
  plainVerseHtml,
  title = 'Lyrics & transcript',
  activeAnchor,
  onSeek,
}: BattleLyricsPanelProps) {
  const { video } = lyricsData
  const [textSize, setTextSize] = useState(2)
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null)
  const [correctingLine, setCorrectingLine] = useState<LyricLine | null>(null)
  const corrections = useLineCorrections(battleId)

  const outline = useMemo(() => buildTranscriptOutline(video), [video])

  const textClass = TEXT_SIZE_CLASSES[textSize - 1]
  const highlighted = selectedAnchor ?? activeAnchor ?? null

  if (!video.lines.length && plainVerseHtml) {
    return (
      <section aria-labelledby="battle-transcript">
        <TranscriptHeading id="battle-transcript" title={title} />
        <div className="border-y border-line py-5">
          <div
            lang="fil"
            className="max-w-measure text-base leading-loose text-fg [&_p+p]:mt-4"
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
        <div className="flex flex-col items-start gap-2 border border-line bg-surface bg-[image:var(--hatch)] px-5 py-8">
          <p className="font-display text-2xl font-bold uppercase leading-none text-fg">
            No transcript available yet.
          </p>
          <p className="text-sm text-fg-muted">The bars for this battle have not been written down yet.</p>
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

      <div className="sticky top-14 z-20 -mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line-strong bg-bg py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <label
            htmlFor="lyrics-size"
            className="flex shrink-0 items-center gap-1.5 text-sm text-fg-subtle"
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
            className="h-11 w-28 cursor-pointer accent-[var(--fg)] sm:w-36"
          />
          <span className="tnum shrink-0 text-xs text-fg-subtle">{textSize}/5</span>
        </div>

        {onSeek ? (
          <p className="text-sm text-fg-subtle">Tap a line to jump the video</p>
        ) : null}
      </div>

      <div lang="fil" className="pt-2">
        {outline.rounds.map((round) => (
          <section
            key={round.key}
            id={round.key}
            aria-labelledby={round.headingId}
            className="scroll-mt-32"
          >
            <h3
              id={round.headingId}
              className="mt-10 flex items-center gap-3 font-display text-2xl font-bold uppercase leading-none text-fg after:h-px after:flex-1 after:bg-line-strong first:mt-4"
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
                    className="mt-6 mb-2 inline-flex font-display text-base font-bold uppercase leading-none tracking-[0.04em] text-fg-muted"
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
                        className={`group -mx-2 flex scroll-mt-32 items-baseline gap-3 border-l-[3px] border-transparent px-2 py-1 transition-colors duration-[--dur-fast] ease-out target:border-accent target:bg-accent-soft data-[active=true]:border-accent data-[active=true]:bg-accent-soft ${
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
                          className="tnum w-12 shrink-0 py-1 text-xs text-fg-subtle underline decoration-transparent underline-offset-2 transition-colors hover:text-fg hover:decoration-accent focus-visible:text-fg"
                        >
                          {stamp}
                        </a>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`max-w-measure ${textClass} leading-relaxed text-fg transition-colors`}
                          >
                            {line.text}
                          </p>
                          {corrections.isPending(line.id) ? (
                            <span className="mt-1 inline-flex items-center bg-warn-soft px-2 py-0.5 text-2xs font-semibold uppercase tracking-label text-warn">
                              Pending review
                            </span>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          aria-label={`Suggest correction for line at ${formatTimestamp(line.timestamp)}`}
                          aria-haspopup="dialog"
                          data-active={correctingLine?.id === line.id ? 'true' : undefined}
                          onClick={(event) => {
                            event.stopPropagation()
                            setCorrectingLine(line)
                          }}
                          className="-my-1 flex h-11 w-11 shrink-0 items-center justify-center self-start text-fg-subtle transition-[color,background-color,opacity] duration-[--dur-fast] ease-out hover:bg-surface-2 hover:text-fg focus-visible:opacity-100 active:bg-surface-3 data-[active=true]:text-accent data-[active=true]:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
                        >
                          <PenLine className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </section>
            ))}
          </section>
        ))}
      </div>

      {correctingLine ? (
        <LineCorrectionDrawer
          key={correctingLine.id}
          line={correctingLine}
          onClose={() => setCorrectingLine(null)}
          onSubmit={corrections.submit}
        />
      ) : null}

      {onSeek ? (
        <p className="mt-10 border-t-[3px] border-fg pt-4 text-sm text-fg-muted">
          Watch mode gives you synced lyrics, rhyme highlighting and annotations.
        </p>
      ) : null}
    </section>
  )
}
