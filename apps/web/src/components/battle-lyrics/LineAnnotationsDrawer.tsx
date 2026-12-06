import { Loader2, Pencil, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { AnnotationSaveResult } from '#/hooks/use-battle-annotations'
import { ANNOTATION_BODY_MAX_LENGTH } from '#/lib/battle-lyrics/annotation-errors'
import {
  getAnnotationFragment,
  resolvePhraseSpan,
} from '#/lib/battle-lyrics/annotation-span'
import type { LineAnnotation, LyricLine } from '#/lib/battle-lyrics/types'
import { formatTimestamp } from '@battlerapph/utils'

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden border border-line-strong bg-surface shadow-lg divide-y divide-line">
        <div className="flex items-center justify-between bg-bg-inset p-4">
          <span className="text-base font-bold text-fg">
            {editingId ? 'Edit annotation' : 'Explain this line'}
          </span>
          <button type="button" onClick={onClose} className="p-1 text-fg-muted transition-colors hover:text-fg">
            <X className="w-5 h-5 text-accent" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4 font-sans text-xs">
          <p className="label text-fg-subtle">
            at {formatTimestamp(line.timestamp)} · saved to battlerapph
          </p>

          <div className="border-l-2 border-line-strong bg-surface-2 p-3 text-sm leading-loose text-fg">
            {line.text}
          </div>

          <div className="space-y-1">
            <label className="label block text-fg-subtle">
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
              className="w-full border border-line bg-bg p-2.5 text-sm text-fg outline-none transition-colors focus:border-line-strong"
            />
          </div>

          <div className="space-y-1">
            <label className="label block text-fg-subtle">
              Your explanation
            </label>
            <textarea
              ref={bodyRef}
              rows={4}
              maxLength={ANNOTATION_BODY_MAX_LENGTH}
              value={body}
              onChange={(e) => {
                setBody(e.target.value)
                setFormError(null)
              }}
              disabled={submitting}
              className="w-full resize-none border border-line bg-bg p-2.5 text-sm text-fg outline-none transition-colors focus:border-line-strong"
              placeholder="Break down slang, references, wordplay…"
            />
          </div>

          {formError === 'phrase_not_found' ? (
            <p className="text-2xs text-warn">
              Phrase not found in line. Check spelling or leave empty for the whole line.
            </p>
          ) : null}
          {formError === 'unauthorized' ? (
            <p className="text-2xs text-warn">Log in to add annotations.</p>
          ) : null}
          {formError === 'rate_limited' ? (
            <p className="text-2xs text-warn">
              You have added a lot of annotations in the last hour. Try again later.
            </p>
          ) : null}
          {formError === 'limit_reached' ? (
            <p className="text-2xs text-warn">
              You have reached the annotation limit for your account.
            </p>
          ) : null}
          {formError === 'validation_error' ? (
            <p className="text-2xs text-warn">
              This line cannot be annotated yet.
            </p>
          ) : null}

          {lineAnnotations.length > 0 ? (
            <ul className="space-y-3 border-t border-line pt-4">
              {lineAnnotations.map((annotation) => {
                const fragment = getAnnotationFragment(
                  line.text,
                  annotation.start,
                  annotation.end,
                )
                return (
                  <li
                    key={annotation.id}
                    className="space-y-2 border border-line bg-bg-inset p-3"
                  >
                    <p className="text-2xs font-semibold text-accent">
                      {fragment === line.text ? 'Whole line' : `“${fragment}”`}
                    </p>
                    <p className="text-sm leading-normal text-fg">
                      {annotation.body}
                    </p>
                    <p className="label text-fg-subtle">
                      {annotation.author ?? 'Anonymous'}
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(annotation)}
                        className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:text-accent"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(annotation.id)
                          if (editingId === annotation.id) resetForm()
                        }}
                        className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:text-destructive"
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
              className="whitespace-nowrap border border-line-strong px-4 py-2.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-accent hover:text-accent"
            >
              {editingId ? 'Cancel edit' : 'Close'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
