import { Loader2, Pencil, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { AnnotationSaveResult } from '#/hooks/use-battle-annotations'
import {
  getAnnotationFragment,
  resolvePhraseSpan,
} from '#/lib/battle-lyrics/annotation-span'
import { formatTimestamp } from '#/lib/battle-lyrics/lyrics'
import type { LineAnnotation, LyricLine } from '#/lib/battle-lyrics/types'

interface LineAnnotationsDrawerProps {
  line: LyricLine
  lineAnnotations: LineAnnotation[]
  onClose: () => void
  onAdd: (input: {
    lineId: number
    phrase: string
    body: string
  }) => Promise<AnnotationSaveResult>
  onUpdate: (input: {
    id: string
    lineId: number
    phrase: string
    body: string
  }) => AnnotationSaveResult
  onDelete: (id: string) => void
}

export function LineAnnotationsDrawer({
  line,
  lineAnnotations,
  onClose,
  onAdd,
  onUpdate,
  onDelete,
}: LineAnnotationsDrawerProps) {
  const [phrase, setPhrase] = useState('')
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<AnnotationSaveResult | null>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  const resetForm = useCallback(() => {
    setPhrase('')
    setBody('')
    setEditingId(null)
    setFormError(null)
  }, [])

  useEffect(() => {
    bodyRef.current?.focus()
  }, [editingId])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const startEdit = useCallback(
    (annotation: LineAnnotation) => {
      setEditingId(annotation.id)
      setPhrase(getAnnotationFragment(line.text, annotation.start, annotation.end))
      setBody(annotation.body)
      setFormError(null)
    },
    [line.text],
  )

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setFormError(null)

    const result = editingId
      ? onUpdate({
          id: editingId,
          lineId: line.id,
          phrase,
          body,
        })
      : await onAdd({ lineId: line.id, phrase, body })

    setSubmitting(false)

    if (result === 'ok') {
      resetForm()
      return
    }
    setFormError(result)
  }

  const trimmedBody = body.trim()
  const canSubmit =
    !submitting &&
    trimmedBody.length > 0 &&
    (phrase.trim().length === 0 || resolvePhraseSpan(line.text, phrase) !== null)

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-[#0A0A0A] border border-white/15 rounded-none w-full max-w-md overflow-hidden shadow-2xl divide-y divide-white/10">
        <div className="p-4 flex justify-between items-center bg-[#0d0d0f]">
          <span className="font-serif italic font-bold text-sm text-white">
            {editingId ? 'Edit annotation' : 'Explain this line'}
          </span>
          <button type="button" onClick={onClose} className="p-1 text-gray-500 hover:text-white">
            <X className="w-5 h-5 text-accent" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4 font-sans text-xs">
          <p className="font-mono text-[9px] text-gray-500 uppercase tracking-wider">
            at {formatTimestamp(line.timestamp)} · saved to battlerapph
          </p>

          <div className="p-3 bg-white/5 border border-white/5 text-gray-300 italic rounded-none font-serif">
            {line.text}
          </div>

          <div className="space-y-1">
            <label className="text-[9px] text-[#888] font-mono uppercase tracking-wider block">
              Words or phrase
            </label>
            <input
              type="text"
              value={phrase}
              onChange={(e) => {
                setPhrase(e.target.value)
                setFormError(null)
              }}
              disabled={submitting}
              placeholder="Leave empty to explain the whole line"
              className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-accent/40"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] text-[#888] font-mono uppercase tracking-wider block">
              Your explanation
            </label>
            <textarea
              ref={bodyRef}
              rows={4}
              value={body}
              onChange={(e) => {
                setBody(e.target.value)
                setFormError(null)
              }}
              disabled={submitting}
              className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-accent/40 resize-none"
              placeholder="Break down slang, references, wordplay…"
            />
          </div>

          {formError === 'phrase_not_found' ? (
            <p className="text-amber-400/90 text-[10px]">
              Phrase not found in line. Check spelling or leave empty for the whole line.
            </p>
          ) : null}
          {formError === 'unauthorized' ? (
            <p className="text-amber-400/90 text-[10px]">Log in to add annotations.</p>
          ) : null}
          {formError === 'validation_error' ? (
            <p className="text-amber-400/90 text-[10px]">
              This line cannot be annotated yet.
            </p>
          ) : null}

          {lineAnnotations.length > 0 ? (
            <ul className="space-y-3 border-t border-white/10 pt-4">
              {lineAnnotations.map((annotation) => {
                const fragment = getAnnotationFragment(
                  line.text,
                  annotation.start,
                  annotation.end,
                )
                return (
                  <li
                    key={annotation.id}
                    className="bg-black/40 border border-white/10 p-3 rounded-none space-y-2"
                  >
                    <p className="text-accent font-semibold italic text-[11px]">
                      {fragment === line.text ? 'Whole line' : `“${fragment}”`}
                    </p>
                    <p className="text-gray-300 font-serif italic leading-relaxed">
                      {annotation.body}
                    </p>
                    <p className="text-[9px] text-gray-500 font-mono uppercase">
                      {annotation.author ?? 'Anonymous'}
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(annotation)}
                        className="text-gray-400 hover:text-accent flex items-center gap-1 text-[10px] uppercase font-bold"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(annotation.id)
                          if (editingId === annotation.id) resetForm()
                        }}
                        className="text-gray-400 hover:text-red-400 flex items-center gap-1 text-[10px] uppercase font-bold"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : null}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 py-2.5 bg-accent hover:bg-accent/90 text-black font-black text-[10px] uppercase tracking-widest rounded-none disabled:opacity-50"
            >
              {submitting ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving…
                </span>
              ) : editingId ? (
                'Save annotation'
              ) : (
                'Add annotation'
              )}
            </button>
            <button
              type="button"
              onClick={editingId ? resetForm : onClose}
              className="px-4 py-2.5 bg-white/5 border border-white/10 text-gray-300 font-bold text-[10px] uppercase tracking-wider rounded-none"
            >
              {editingId ? 'Cancel edit' : 'Close'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
