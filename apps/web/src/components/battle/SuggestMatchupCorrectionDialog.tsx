import { useEffect, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, Loader2, LogIn, X } from 'lucide-react'

import { MATCHUP_CORRECTION_MAX } from '@battlerapph/data'
import { useMatchupCorrectionForm } from '#/hooks/use-matchup-correction-form'

interface SuggestMatchupCorrectionDialogProps {
  battleId: string
  lineup: string
  onClose: () => void
}

const BUTTON =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out disabled:cursor-not-allowed'

const SECONDARY = `${BUTTON} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px disabled:opacity-50`

const PRIMARY = `${BUTTON} bg-accent text-accent-fg hover:bg-accent-hover active:translate-y-px disabled:bg-surface-3 disabled:text-fg-subtle`

const FIELD_INPUT =
  'w-full resize-y border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-fg disabled:opacity-60 aria-[invalid=true]:border-destructive'

export function SuggestMatchupCorrectionDialog({ battleId, lineup, onClose }: SuggestMatchupCorrectionDialogProps) {
  const form = useMatchupCorrectionForm({ battleId, onClose })
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (form.isSent) doneRef.current?.focus()
    else inputRef.current?.focus()
  }, [form.isSent])

  if (form.isSignInOpen) return null

  const inputId = 'matchup-correction-value'
  const messageId = 'matchup-correction-message'
  const message = form.error ?? form.hint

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
        aria-labelledby="matchup-correction-title"
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-[3px] border-fg bg-surface pb-[env(safe-area-inset-bottom)] sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2
            id="matchup-correction-title"
            className="font-display text-2xl font-bold uppercase leading-none text-fg"
          >
            Suggest a correction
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

        {form.isSent ? (
          <div className="space-y-4 p-5 text-sm" role="status">
            <p className="flex items-start gap-2.5 text-base leading-relaxed text-fg">
              <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span>Your lineup correction was sent for review. An admin checks it before anything changes.</span>
            </p>
            <p className="text-fg-muted">
              Follow it under{' '}
              <Link to="/account/feedbacks" className="wiki text-fg">
                Your feedback
              </Link>{' '}
              in your account.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={form.sendAnother} className={SECONDARY}>
                Send another
              </button>
              <button type="button" ref={doneRef} onClick={onClose} className={PRIMARY}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              void form.submit()
            }}
            className="space-y-4 p-5 text-sm"
          >
            <p className="label text-fg-subtle">An admin reviews it before anything changes</p>

            <div className="border-l-[3px] border-fg bg-bg-inset p-3 text-base leading-relaxed text-fg">
              <span className="label mb-1 block text-fg-subtle">Listed now</span>
              <span className="font-display text-lg font-bold uppercase [overflow-wrap:anywhere]">
                {lineup || 'No emcees listed'}
              </span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={inputId} className="label block text-fg-subtle">
                What’s wrong?
              </label>
              <textarea
                ref={inputRef}
                id={inputId}
                rows={4}
                maxLength={MATCHUP_CORRECTION_MAX + 50}
                placeholder="A missing or wrong emcee, someone on the wrong side…"
                value={form.suggested}
                onChange={(event) => form.changeSuggested(event.target.value)}
                disabled={form.isSubmitting}
                aria-invalid={form.error ? true : undefined}
                aria-describedby={message ? messageId : undefined}
                className={FIELD_INPUT}
              />
              {message ? (
                <p
                  id={messageId}
                  role={form.error ? 'alert' : undefined}
                  className={`text-sm ${form.error ? 'text-destructive' : 'text-fg-muted'}`}
                >
                  {message}
                </p>
              ) : null}
              {!form.isSignedIn ? (
                <p className="text-sm text-fg-muted">You can write your correction now. Sign in to send it.</p>
              ) : null}
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={onClose} disabled={form.isSubmitting} className={SECONDARY}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={form.isSignedIn ? !form.canSubmit : false}
                aria-busy={form.isSubmitting || undefined}
                className={PRIMARY}
              >
                {form.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
                  </>
                ) : form.isSignedIn ? (
                  'Send correction'
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" /> Sign in to send
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
