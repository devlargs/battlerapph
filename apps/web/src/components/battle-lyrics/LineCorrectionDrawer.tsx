import { Loader2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { formatTimestamp } from '#/lib/battle-lyrics/lyrics'
import type { LyricLine } from '#/lib/battle-lyrics/types'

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden border border-line-strong bg-surface shadow-lg divide-y divide-line">
        <div className="flex items-center justify-between bg-bg-inset p-4">
          <span className="text-base font-bold text-fg">
            Suggest lyric correction
          </span>
          <button type="button" onClick={onClose} className="p-1 text-fg-muted transition-colors hover:text-fg">
            <X className="w-5 h-5 text-accent" />
          </button>
        </div>

        <div className="p-5 space-y-4 font-sans text-xs">
          <p className="label text-fg-subtle">
            at {formatTimestamp(line.timestamp)}
          </p>

          <div className="border-l-2 border-accent bg-accent-soft p-3 text-sm leading-loose text-fg">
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
              className="w-full resize-none border border-line bg-bg p-2.5 text-sm text-fg outline-none transition-colors focus:border-line-strong"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 whitespace-nowrap border border-line-strong py-2.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-accent hover:text-accent"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => void handleSubmit()}
              className="flex-1 py-2.5 bg-accent hover:bg-accent/90 text-black font-black uppercase text-[10px] tracking-wider rounded-none disabled:opacity-50 inline-flex items-center justify-center gap-2"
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
