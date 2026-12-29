import { useEffect, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, ChevronDown, Loader2, LogIn, X } from 'lucide-react'

import { FACTS_CORRECTION_MAX, type FactsCorrectionPage, OTHER_FACT } from '@battlerapph/data'
import { VenueChoiceField } from '#/components/battle/VenueChoiceField'
import { useFactsCorrectionForm } from '#/hooks/use-facts-correction-form'

export type FactChoice = {
  label: string
  listed: string
}

export type CorrectionWording = {
  choice: string
  text: string
  placeholder: string
  other?: string
}

const FACT_WORDING: CorrectionWording = {
  choice: 'Which fact?',
  text: 'What should it be?',
  placeholder: 'The right value, and where you saw it if you can…',
}

interface SuggestFactsCorrectionDialogProps {
  page: FactsCorrectionPage
  pageId: string
  choices: FactChoice[]
  wording?: CorrectionWording
  onClose: () => void
}

const BUTTON =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out disabled:cursor-not-allowed'

const SECONDARY = `${BUTTON} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px disabled:opacity-50`

const PRIMARY = `${BUTTON} bg-accent text-accent-fg hover:bg-accent-hover active:translate-y-px disabled:bg-surface-3 disabled:text-fg-subtle`

const FIELD_INPUT =
  'w-full resize-y border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-fg disabled:opacity-60 aria-[invalid=true]:border-destructive'

const SELECT_INPUT = `${FIELD_INPUT} min-h-11 appearance-none pr-10`

export function SuggestFactsCorrectionDialog({
  page,
  pageId,
  choices,
  wording = FACT_WORDING,
  onClose,
}: SuggestFactsCorrectionDialogProps) {
  const form = useFactsCorrectionForm({ page, pageId, initialFact: choices[0]?.label, onClose })
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (form.isSent) doneRef.current?.focus()
    else inputRef.current?.focus()
  }, [form.isSent])

  if (form.isSignInOpen) return null

  const factId = 'facts-correction-fact'
  const inputId = 'facts-correction-value'
  const venueId = 'facts-correction-venue'
  const messageId = 'facts-correction-message'
  const message = form.error ?? form.hint
  const other = wording.other ?? OTHER_FACT
  const chosen = choices.find((choice) => choice.label === form.fact)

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
        aria-labelledby="facts-correction-title"
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-[3px] border-fg bg-surface pb-[env(safe-area-inset-bottom)] sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2
            id="facts-correction-title"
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
              <span>Your correction was sent for review. An admin checks it before anything changes.</span>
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

            <div className="space-y-1.5">
              <label htmlFor={factId} className="label block text-fg-subtle">
                {wording.choice}
              </label>
              <div className="relative">
                <select
                  id={factId}
                  value={form.fact}
                  onChange={(event) => form.changeFact(event.target.value)}
                  disabled={form.isSubmitting}
                  className={SELECT_INPUT}
                >
                  {choices.map((choice) => (
                    <option key={choice.label} value={choice.label}>
                      {choice.label}
                    </option>
                  ))}
                  <option value={other}>{other}</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                  aria-hidden="true"
                />
              </div>
            </div>

            {chosen ? (
              <div className="border-l-[3px] border-fg bg-bg-inset p-3 text-base leading-relaxed text-fg">
                <span className="label mb-1 block text-fg-subtle">Listed now</span>
                <span className="[overflow-wrap:anywhere]">{chosen.listed || 'Nothing listed'}</span>
              </div>
            ) : null}

            {form.picksVenue ? (
              <VenueChoiceField
                id={venueId}
                label={wording.text}
                listed={chosen?.listed}
                value={form.venue}
                onChange={form.changeVenue}
                disabled={form.isSubmitting}
                isInvalid={Boolean(form.error) && !form.isWriting}
                describedBy={message && !form.isWriting ? messageId : undefined}
                className={SELECT_INPUT}
              />
            ) : null}

            <div className="space-y-1.5 empty:hidden">
              {form.isWriting ? (
                <>
                  <label htmlFor={inputId} className="label block text-fg-subtle">
                    {form.picksVenue ? 'Which venue?' : wording.text}
                  </label>
                  <textarea
                    ref={inputRef}
                    id={inputId}
                    rows={4}
                    maxLength={FACTS_CORRECTION_MAX + 50}
                    placeholder={
                      form.picksVenue ? 'Its name, city, and where you saw it if you can…' : wording.placeholder
                    }
                    value={form.written}
                    onChange={(event) => form.changeSuggested(event.target.value)}
                    disabled={form.isSubmitting}
                    aria-invalid={form.error ? true : undefined}
                    aria-describedby={message ? messageId : undefined}
                    className={FIELD_INPUT}
                  />
                </>
              ) : null}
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
