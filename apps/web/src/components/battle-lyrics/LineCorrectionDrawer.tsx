import { Loader2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { LyricLine } from '@battlerapph/data'
import { formatTimestamp } from '@battlerapph/utils'

export interface LineCorrectionPayload {
  youtubeId: string
  lineId: number
  originalText: string
  suggestedText: string
}

interface LineCorrectionDrawerProps {
  youtubeId: string
  line: LyricLine
  onClose: () => void
  onSubmit?: (payload: LineCorrectionPayload) => void | Promise<void>
}

export function LineCorrectionDrawer({
  youtubeId,
  line,
  onClose,
  onSubmit,
}: LineCorrectionDrawerProps) {
  const [suggestedText, setSuggestedText] = useState(line.text)
  const [submitting, setSubmitting] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
    textareaRef.current?.select()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const trimmed = suggestedText.trim()
  const canSubmit = !submitting && trimmed.length > 0 && trimmed !== line.text.trim()

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return
    setSubmitting(true)
    try {
      await onSubmit?.({
        youtubeId,
        lineId: line.id,
        originalText: line.text,
        suggestedText: trimmed,
      })
      onClose()
    } finally {
      setSubmitting(false)
    }
  }, [canSubmit, line.id, line.text, onClose, onSubmit, trimmed, youtubeId])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-overlay sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-[3px] border-fg bg-surface divide-y divide-line sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong">
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <span className="font-display text-2xl font-bold uppercase leading-none text-fg">
            Suggest lyric correction
          </span>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center text-fg-muted transition-colors hover:text-fg">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 font-sans text-sm">
          <p className="label text-fg-subtle">
            at {formatTimestamp(line.timestamp)}
          </p>

          <div className="border-l-[3px] border-fg bg-bg-inset p-3 text-base leading-relaxed text-fg">
            &ldquo;{line.text}&rdquo;
          </div>

          <div className="space-y-1">
            <label className="label block text-fg-subtle">
              Proposed correction
            </label>
            <textarea
              ref={textareaRef}
              rows={3}
              value={suggestedText}
              onChange={(e) => setSuggestedText(e.target.value)}
              disabled={submitting}
              className="w-full resize-none border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors focus:border-fg"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 flex-1 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => void handleSubmit()}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap bg-accent px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Submitting…
                </>
              ) : (
                'Submit correction'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
