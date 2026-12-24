import { useEffect, useRef } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Check, Loader2 } from 'lucide-react'

import {
  CONTACT_EMAIL_MAX,
  CONTACT_MESSAGE_MAX,
  CONTACT_NAME_MAX,
  type ContactField,
} from '@battlerapph/data'
import { useContactForm } from '#/hooks/use-contact-form'

const BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out disabled:cursor-not-allowed'

const SECONDARY = `${BUTTON} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px disabled:opacity-50`

const PRIMARY = `${BUTTON} w-full bg-accent text-accent-fg hover:bg-accent-hover active:translate-y-px disabled:bg-surface-3 disabled:text-fg-subtle sm:w-auto`

const INPUT =
  'w-full min-w-0 border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-fg disabled:opacity-60 aria-[invalid=true]:border-destructive'

const FIELDS: Array<{
  field: Exclude<ContactField, 'message'>
  label: string
  type: string
  autoComplete: string
  maxLength: number
}> = [
  { field: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name', maxLength: CONTACT_NAME_MAX },
  { field: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name', maxLength: CONTACT_NAME_MAX },
  { field: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: CONTACT_EMAIL_MAX },
]

export default function ContactForm() {
  const form = useContactForm()
  const isLocked = !useHydrated() || form.isSubmitting
  const refs = useRef<Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>>({})
  const doneRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (form.isSent) doneRef.current?.focus()
  }, [form.isSent])

  useEffect(() => {
    if (form.invalidField) refs.current[form.invalidField]?.focus()
  }, [form.invalidField])

  if (form.isSent) {
    return (
      <div className="space-y-4" role="status">
        <p
          ref={doneRef}
          tabIndex={-1}
          className="flex items-start gap-2.5 text-base leading-relaxed text-fg outline-none"
        >
          <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>Message sent. An admin reads every message and replies by email when needed.</span>
        </p>
        <button type="button" onClick={form.sendAnother} className={SECONDARY}>
          Send another
        </button>
      </div>
    )
  }

  const errorId = (field: ContactField) => `contact-${field}-error`

  return (
    <form
      noValidate
      aria-label="Contact form"
      onSubmit={(event) => {
        event.preventDefault()
        void form.submit()
      }}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      {FIELDS.map(({ field, label, type, autoComplete, maxLength }) => {
        const error = form.fieldError(field)
        return (
          <div key={field} className={`min-w-0 space-y-1.5 ${field === 'email' ? 'sm:col-span-2' : ''}`}>
            <label htmlFor={`contact-${field}`} className="label block text-fg-subtle">
              {label}
            </label>
            <input
              ref={(node) => {
                refs.current[field] = node
              }}
              id={`contact-${field}`}
              name={field}
              type={type}
              autoComplete={autoComplete}
              maxLength={maxLength}
              value={form.values[field]}
              onChange={(event) => form.change(field, event.target.value)}
              disabled={isLocked}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId(field) : undefined}
              className={`${INPUT} min-h-11`}
            />
            {error ? (
              <p id={errorId(field)} className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>
        )
      })}

      <div className="min-w-0 space-y-1.5 sm:col-span-2">
        <label htmlFor="contact-message" className="label block text-fg-subtle">
          Message
        </label>
        <textarea
          ref={(node) => {
            refs.current.message = node
          }}
          id="contact-message"
          name="message"
          rows={5}
          maxLength={CONTACT_MESSAGE_MAX + 50}
          placeholder="A battle we are missing, a takedown request, a question…"
          value={form.values.message}
          onChange={(event) => form.change('message', event.target.value)}
          disabled={isLocked}
          aria-invalid={form.fieldError('message') ? true : undefined}
          aria-describedby={form.fieldError('message') ? errorId('message') : undefined}
          className={`${INPUT} resize-y`}
        />
        {form.fieldError('message') ? (
          <p id={errorId('message')} className="text-sm text-destructive">
            {form.fieldError('message')}
          </p>
        ) : null}
      </div>

      {form.formError ? (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {form.formError}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isLocked}
          aria-busy={form.isSubmitting || undefined}
          className={PRIMARY}
        >
          {form.isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Sending…
            </>
          ) : (
            'Send message'
          )}
        </button>
      </div>
    </form>
  )
}
