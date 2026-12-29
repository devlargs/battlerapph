import { useEffect, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, ChevronDown, Loader2, LogIn, X } from 'lucide-react'

import {
  type EditableEmcee,
  EMCEE_EDIT_FIELDS,
  emceeEditField,
  type EmceeEditFieldKey,
} from '@battlerapph/data'
import { AvatarSuggestionField } from '#/components/emcee/AvatarSuggestionField'
import { useEmceeEditForm } from '#/hooks/use-emcee-edit-form'

interface SuggestEmceeEditDialogProps {
  emcee: EditableEmcee & { _id: string }
  onClose: () => void
}

const BUTTON =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out disabled:cursor-not-allowed'

const SECONDARY = `${BUTTON} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px disabled:opacity-50`

const PRIMARY = `${BUTTON} bg-accent text-accent-fg hover:bg-accent-hover active:translate-y-px disabled:bg-surface-3 disabled:text-fg-subtle`

const FIELD_INPUT =
  'w-full border border-line bg-bg px-3 py-2.5 text-base text-fg outline-none transition-colors focus:border-fg disabled:opacity-60 aria-[invalid=true]:border-destructive'

export function SuggestEmceeEditDialog({ emcee, onClose }: SuggestEmceeEditDialogProps) {
  const form = useEmceeEditForm({ emcee, onClose })
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const doneRef = useRef<HTMLButtonElement>(null)
  const fieldKey = form.field.key
  const isSent = form.sentField !== null

  useEffect(() => {
    if (isSent) doneRef.current?.focus()
    else inputRef.current?.focus()
  }, [fieldKey, isSent])

  if (form.isSignInOpen) return null

  const inputId = 'emcee-edit-value'
  const messageId = 'emcee-edit-message'
  const message = form.error ?? form.hint
  const isMultiline = form.field.kind === 'multiline'
  const isLink = form.field.kind === 'url'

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
        aria-labelledby="emcee-edit-title"
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-[3px] border-fg bg-surface pb-[env(safe-area-inset-bottom)] sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 id="emcee-edit-title" className="font-display text-2xl font-bold uppercase leading-none text-fg">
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

        {form.sentField ? (
          <div className="space-y-4 p-5 text-sm" role="status">
            <p className="flex items-start gap-2.5 text-base leading-relaxed text-fg">
              <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span>
                Your {emceeEditField(form.sentField).label.toLowerCase()} suggestion was sent for review. An admin checks it
                before it goes live.
              </span>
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
                Suggest another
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
            <p className="label text-fg-subtle">An admin reviews it before it goes live</p>

            <div className="space-y-1.5">
              <label htmlFor="emcee-edit-field" className="label block text-fg-subtle">
                Detail
              </label>
              <div className="relative">
                <select
                  id="emcee-edit-field"
                  value={fieldKey}
                  onChange={(event) => form.chooseField(event.target.value as EmceeEditFieldKey)}
                  disabled={form.isSubmitting}
                  className={`${FIELD_INPUT} min-h-11 appearance-none pr-10`}
                >
                  {EMCEE_EDIT_FIELDS.map((field) => (
                    <option key={field.key} value={field.key}>
                      {field.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                  aria-hidden="true"
                />
              </div>
            </div>

            {form.field.kind === 'picture' ? (
              <AvatarSuggestionField
                alias={emcee.alias}
                current={form.current}
                link={form.suggested}
                isLinkValid={form.isLinkValid}
                draft={form.pictureDraft}
                message={message}
                isError={form.error !== null}
                disabled={form.isSubmitting}
                buttonClassName={SECONDARY}
                inputClassName={FIELD_INPUT}
              />
            ) : (
              <>
                <div className="border-l-[3px] border-fg bg-bg-inset p-3 text-base leading-relaxed text-fg-muted">
                  <span className="label mb-1 block text-fg-subtle">Now</span>
                  {form.current ? (
                    <span className="line-clamp-6 whitespace-pre-line [overflow-wrap:anywhere]">{form.current}</span>
                  ) : (
                    <span className="text-fg-subtle">Not on the profile yet</span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={inputId} className="label block text-fg-subtle">
                    Your suggestion
                  </label>
                  {isMultiline ? (
                    <textarea
                      ref={inputRef}
                      id={inputId}
                      rows={fieldKey === 'longDescription' ? 7 : 3}
                      maxLength={form.field.maxLength + 50}
                      value={form.suggested}
                      onChange={(event) => form.changeSuggested(event.target.value)}
                      disabled={form.isSubmitting}
                      aria-invalid={form.error ? true : undefined}
                      aria-describedby={message ? messageId : undefined}
                      className={`${FIELD_INPUT} resize-y`}
                    />
                  ) : (
                    <input
                      ref={inputRef}
                      id={inputId}
                      type={isLink ? 'url' : 'text'}
                      inputMode={isLink ? 'url' : undefined}
                      autoComplete="off"
                      placeholder={isLink ? 'https://' : undefined}
                      maxLength={form.field.maxLength + 50}
                      value={form.suggested}
                      onChange={(event) => form.changeSuggested(event.target.value)}
                      disabled={form.isSubmitting}
                      aria-invalid={form.error ? true : undefined}
                      aria-describedby={message ? messageId : undefined}
                      className={`${FIELD_INPUT} min-h-11`}
                    />
                  )}
                  {message ? (
                    <p
                      id={messageId}
                      role={form.error ? 'alert' : undefined}
                      className={`text-sm ${form.error ? 'text-destructive' : 'text-fg-muted'}`}
                    >
                      {message}
                    </p>
                  ) : null}
                </div>
              </>
            )}

            {!form.isSignedIn ? (
              <p className="text-sm text-fg-muted">
                {form.field.kind === 'picture' ? 'You can add a picture now.' : 'You can write your suggestion now.'} Sign in to send it.
              </p>
            ) : null}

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
                  'Send suggestion'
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
