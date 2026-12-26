import { ChevronDown, Loader2, PenLine, Type } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import {
  type BattleLyricsData,
  buildTranscriptOutline,
  lineAnchorId,
  type LyricLine,
  type TranscriptVerse,
} from '@battlerapph/data'
import { formatTimestamp } from '@battlerapph/utils'
import { LineActionPortal } from '#/components/LineActionPortal'
import { DraftBadge } from '#/components/battle-lyrics/DraftBadge'
import { LineCorrectionEditor } from '#/components/line-correction/LineCorrectionEditor'
import { LineCorrectionNote } from '#/components/line-correction/LineCorrectionNote'
import { useLineCorrections } from '#/hooks/use-line-corrections'
import { foldTranscript } from '#/lib/transcript-fold'

interface BattleLyricsPanelProps {
  battleId: string
  lyricsData: BattleLyricsData
  plainVerseHtml?: string
  title?: string
  isDraft?: boolean
  activeAnchor?: string | null
  onSeek?: (seconds: number) => void
}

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
  isDraft = false,
}: {
  id: string
  title: string
  count?: number
  isDraft?: boolean
}) {
  return (
    <div className="section-head relative">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 sm:relative sm:min-w-72">
        <h2 id={id} className="scroll-mt-20">{title}</h2>
        {isDraft ? <DraftBadge /> : null}
      </div>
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
  isDraft = false,
  activeAnchor,
  onSeek,
}: BattleLyricsPanelProps) {
  const { video } = lyricsData
  const [textSize, setTextSize] = useState(2)
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null)
  const [correctingLine, setCorrectingLine] = useState<LyricLine | null>(null)
  const corrections = useLineCorrections(battleId, video.lines)

  const listRef = useRef<HTMLDivElement>(null)

  const outline = useMemo(() => buildTranscriptOutline(video), [video])
  const folded = useMemo(() => foldTranscript(outline.rounds), [outline])
  const [showsAllLines, setShowsAllLines] = useState(false)
  const linesByAnchor = useMemo(
    () => new Map(video.lines.map((line) => [lineAnchorId(line), line])),
    [video],
  )

  useEffect(() => {
    if (!activeAnchor) return
    const target = document.getElementById(activeAnchor)
    if (target?.closest('[data-after-fold]')) setShowsAllLines(true)
  }, [activeAnchor])

  const revealAllLines = () => {
    flushSync(() => setShowsAllLines(true))
    listRef.current
      ?.querySelector<HTMLElement>('[data-after-fold] .lyric-time')
      ?.focus({ preventScroll: true })
  }

  const highlighted = selectedAnchor ?? activeAnchor ?? null

  if (!video.lines.length && plainVerseHtml) {
    return (
      <section aria-labelledby="battle-transcript">
        <TranscriptHeading id="battle-transcript" title={title} isDraft={isDraft} />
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

  const closeEditor = (anchor: string) => {
    flushSync(() => setCorrectingLine(null))
    document
      .getElementById(anchor)
      ?.querySelector<HTMLElement>('.lyric-time')
      ?.focus({ preventScroll: true })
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

  const renderLine = (line: LyricLine, verse: TranscriptVerse) => {
    const anchor = lineAnchorId(line)
    const stamp = formatStamp(line.timestamp)
    const correction = corrections.correctionOf(line.id)

    return (
      <li
        key={anchor}
        id={anchor}
        data-active={highlighted === anchor ? 'true' : undefined}
        onClick={() => handleLineClick(line)}
        className="lyric-line"
      >
        <a
          href={`#${anchor}`}
          onClick={
            onSeek ? () => onSeek(line.timestamp) : undefined
          }
          aria-label={`Play ${
            verse.isEmcee ? verse.displayName : 'this line'
          } from ${stamp}`}
          className="lyric-time"
        >
          {stamp}
        </a>
        {correctingLine?.id === line.id ? (
          <div className="lyric-text">
            <LineCorrectionEditor
              line={line}
              corrections={corrections}
              onClose={() => closeEditor(anchor)}
            />
          </div>
        ) : (
          <p className="lyric-text">
            {line.text}
            <LineCorrectionNote correction={correction} />
          </p>
        )}
        {correction?.status === 'sending' ? (
          <span role="status" aria-label="Sending your correction" className="lyric-fix" data-state="sending">
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-pulse" aria-hidden="true" />
          </span>
        ) : null}
      </li>
    )
  }

  return (
    <section aria-labelledby="battle-transcript">
      <TranscriptHeading
        id="battle-transcript"
        title={title}
        count={outline.lineCount}
        isDraft={isDraft}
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

      <div
        ref={listRef}
        lang="fil"
        data-size={textSize}
        data-seek={onSeek ? '' : undefined}
        data-folded={folded.isLong && !showsAllLines ? '' : undefined}
        className="lyric-list pt-2"
      >
        {folded.rounds.map((round) => (
          <section
            key={round.key}
            id={round.key}
            aria-labelledby={round.headingId}
            data-after-fold={round.startsAfterFold ? '' : undefined}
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
                data-after-fold={verse.leadLines.length === 0 ? '' : undefined}
              >
                {verse.displayName && !verse.isEmcee ? (
                  <p
                    id={`${verse.key}-heading`}
                    lang="en"
                    className="mt-6 mb-2 text-sm leading-none text-fg-subtle"
                  >
                    {verse.displayName}
                  </p>
                ) : null}
                {verse.isEmcee ? (
                  <h4
                    id={`${verse.key}-heading`}
                    className="mt-6 mb-2 inline-flex font-display text-base font-bold uppercase leading-none tracking-[0.04em] text-fg-muted"
                  >
                    {verse.displayName}
                  </h4>
                ) : null}

                {verse.leadLines.length > 0 ? (
                  <ol role="list" className="list-none">
                    {verse.leadLines.map((line) => renderLine(line, verse))}
                  </ol>
                ) : null}
                {verse.restLines.length > 0 ? (
                  <ol role="list" className="list-none" data-after-fold="">
                    {verse.restLines.map((line) => renderLine(line, verse))}
                  </ol>
                ) : null}
              </section>
            ))}
          </section>
        ))}
      </div>

      {folded.isLong && !showsAllLines ? (
        <button
          type="button"
          onClick={revealAllLines}
          className="lyric-unfold"
        >
          Show all {outline.lineCount} lines
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      ) : null}

      <LineActionPortal
        containerRef={listRef}
        lineSelector="li.lyric-line"
        keyAttr="id"
        open={null}
        current={highlighted}
      >
        {(anchor) => {
          const line = linesByAnchor.get(anchor)
          if (!line || correctingLine?.id === line.id) return null
          const correction = corrections.correctionOf(line.id)
          if (correction && correction.status !== 'failed') return null
          return (
            <button
              type="button"
              data-line-action=""
              aria-label={`Suggest correction for line at ${formatTimestamp(line.timestamp)}`}
              onClick={(event) => {
                event.stopPropagation()
                setCorrectingLine(line)
              }}
              className="lyric-fix"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
            </button>
          )
        }}
      </LineActionPortal>

      {onSeek ? (
        <p className="mt-10 border-t-[3px] border-fg pt-4 text-sm text-fg-muted">
          Watch mode gives you synced lyrics, rhyme highlighting and annotations.
        </p>
      ) : null}
    </section>
  )
}
