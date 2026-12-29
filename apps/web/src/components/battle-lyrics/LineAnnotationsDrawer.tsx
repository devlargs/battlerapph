import { Loader2, Pencil, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { AnnotationSaveResult } from '#/hooks/use-battle-annotations'
import {
  ANNOTATION_BODY_MAX_LENGTH,
  getAnnotationFragment,
  type LineAnnotation,
  type LyricLine,
  resolvePhraseSpan,
} from '@battlerapph/data'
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-overlay sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto border-t-[3px] border-fg bg-surface divide-y divide-line sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong">
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <span className="font-display text-2xl font-bold uppercase leading-none text-fg">
            {editingId ? 'Edit annotation' : 'Explain this line'}
          </span>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center text-fg-muted transition-colors hover:text-fg">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4 font-sans text-sm">
          <p className="label text-fg-subtle">
            at {formatTimestamp(line.timestamp)} · saved to battlerapph
          </p>

          <div className="border-l-[3px] border-fg bg-bg-inset p-3 text-base leading-relaxed text-fg">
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
              className="min-h-11 w-full border border-line bg-bg px-3 text-base text-fg outline-none transition-colors focus:border-fg"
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
              className="w-full resize-none border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors focus:border-fg"
              placeholder="Break down slang, references, wordplay…"
            />
          </div>

          {formError === 'phrase_not_found' ? (
            <p className="text-sm text-warn">
              Phrase not found in line. Check spelling or leave empty for the whole line.
            </p>
          ) : null}
          {formError === 'unauthorized' ? (
            <p className="text-sm text-warn">Log in to add annotations.</p>
          ) : null}
          {formError === 'rate_limited' ? (
            <p className="text-sm text-warn">
              You have added a lot of annotations in the last hour. Try again later.
            </p>
          ) : null}
          {formError === 'limit_reached' ? (
            <p className="text-sm text-warn">
              You have reached the annotation limit for your account.
            </p>
          ) : null}
          {formError === 'validation_error' ? (
            <p className="text-sm text-warn">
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
                    className="space-y-2 border-l-[3px] border-accent bg-bg-inset p-3"
                  >
                    <p className="font-display text-base font-bold uppercase text-fg">
                      {fragment === line.text ? 'Whole line' : `“${fragment}”`}
                    </p>
                    <p className="text-sm leading-normal text-fg">
                      {annotation.body}
                    </p>
                    <p className="font-mono text-xs text-fg-subtle">
                      {annotation.author ?? 'Anonymous'}
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(annotation)}
                        className="flex min-h-9 items-center gap-1.5 font-display text-sm font-bold uppercase tracking-[0.04em] text-fg-muted transition-colors hover:text-fg"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(annotation.id)
                          if (editingId === annotation.id) resetForm()
                        }}
                        className="flex min-h-9 items-center gap-1.5 font-display text-sm font-bold uppercase tracking-[0.04em] text-fg-muted transition-colors hover:text-destructive"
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
              className="min-h-11 flex-1 whitespace-nowrap bg-accent px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-50"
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
              className="min-h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
            >
              {editingId ? 'Cancel edit' : 'Close'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
