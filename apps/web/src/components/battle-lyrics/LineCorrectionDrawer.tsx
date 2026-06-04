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
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-[#0A0A0A] border border-white/15 rounded-none w-full max-w-lg overflow-hidden shadow-2xl divide-y divide-white/10">
        <div className="p-4 flex justify-between items-center bg-[#0d0d0f]">
          <span className="font-serif italic font-bold text-sm text-white">
            Suggest lyric correction
          </span>
          <button type="button" onClick={onClose} className="p-1 text-gray-500 hover:text-white">
            <X className="w-5 h-5 text-accent" />
          </button>
        </div>

        <div className="p-5 space-y-4 font-sans text-xs">
          <p className="font-mono text-[9px] text-gray-500 uppercase tracking-wider">
            at {formatTimestamp(line.timestamp)}
          </p>

          <div className="p-3 bg-accent/5 border border-accent/15 text-gray-400 italic rounded-none font-serif">
            &ldquo;{line.text}&rdquo;
          </div>

          <div className="space-y-1">
            <label className="text-[9px] text-[#888] font-mono uppercase tracking-wider block">
              Proposed correction
            </label>
            <textarea
              ref={textareaRef}
              rows={3}
              value={suggestedText}
              onChange={(e) => setSuggestedText(e.target.value)}
              disabled={submitting}
              className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-white focus:outline-none focus:border-accent/40 resize-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-300 font-bold uppercase text-[10px] tracking-wider rounded-none"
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
