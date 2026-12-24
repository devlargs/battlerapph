import { Loader2, LogIn, X } from 'lucide-react'

import { LINE_CORRECTION_MAX_LENGTH, type LyricLine } from '@battlerapph/data'
import { formatTimestamp } from '@battlerapph/utils'
import { useLineCorrectionForm } from '#/hooks/use-line-correction-form'
import type { SubmitLineCorrection } from '#/hooks/use-line-corrections'

interface LineCorrectionDrawerProps {
  line: LyricLine
  onClose: () => void
  onSubmit: SubmitLineCorrection
}

const BUTTON =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out disabled:cursor-not-allowed'

export function LineCorrectionDrawer({ line, onClose, onSubmit }: LineCorrectionDrawerProps) {
  const form = useLineCorrectionForm({ line, onSubmit, onClose })
  const titleId = `battle-correction-title-${line.id}`
  const messageId = `battle-correction-message-${line.id}`
  const message = form.error ?? form.hint

  if (form.isSignInOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-overlay sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !form.isSubmitting) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-[3px] border-fg bg-surface pb-[env(safe-area-inset-bottom)] sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void form.submit()
          }}
          className="divide-y divide-line"
        >
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <h2 id={titleId} className="font-display text-2xl font-bold uppercase leading-none text-fg">
              Suggest lyric correction
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-fg-muted transition-colors hover:text-fg"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 font-sans text-sm">
            <p className="label text-fg-subtle">
              at {formatTimestamp(line.timestamp)} · an admin reviews it before it goes live
            </p>

            <div className="border-l-[3px] border-fg bg-bg-inset p-3 text-base leading-relaxed text-fg-muted">
              <span className="sr-only">Current line: </span>
              {line.text}
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`battle-correction-${line.id}`} className="label block text-fg-subtle">
                Your correction
              </label>
              <textarea
                ref={form.textareaRef}
                id={`battle-correction-${line.id}`}
                rows={3}
                maxLength={LINE_CORRECTION_MAX_LENGTH + 50}
                value={form.suggested}
                onChange={(event) => form.changeSuggested(event.target.value)}
                disabled={form.isSubmitting}
                aria-invalid={form.error ? true : undefined}
                aria-describedby={message ? messageId : undefined}
                className="w-full resize-none border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors focus:border-fg disabled:opacity-60 aria-[invalid=true]:border-destructive"
              />
              {message ? (
                <p id={messageId} role="alert" className="text-sm text-destructive">
                  {message}
                </p>
              ) : null}
              {!form.isSignedIn ? (
                <p className="text-sm text-fg-muted">You can write your fix now. Sign in to send it.</p>
              ) : null}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={form.isSubmitting}
                className={`${BUTTON} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px disabled:opacity-50`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={form.isSignedIn ? !form.canSubmit : false}
                aria-busy={form.isSubmitting || undefined}
                className={`${BUTTON} bg-accent text-accent-fg hover:bg-accent-hover active:translate-y-px disabled:bg-surface-3 disabled:text-fg-subtle`}
              >
                {form.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
                  </>
                ) : form.isSignedIn ? (
                  'Submit correction'
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" /> Sign in to submit
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
