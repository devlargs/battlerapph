import { type FormEvent, useRef, useState } from 'react'
import { changePassword, type ChangePasswordParams, DataError, WRONG_CURRENT_PASSWORD } from '@battlerapph/data'

import { FIELD_ERROR, FIELD_INPUT, FIELD_LABEL, SUBMIT_BUTTON } from '#/components/auth/field'
import { useToast } from '#/hooks/useToast'
import type { AuthUser } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'

const MIN_LENGTH = 8

const EMPTY = { current: '', next: '', confirm: '' }

type FieldName = keyof typeof EMPTY
type Problem = { field: FieldName; message: string }

const FIELDS: Array<{ name: FieldName; label: string; autoComplete: string; hint?: string }> = [
  { name: 'current', label: 'Current password', autoComplete: 'current-password' },
  { name: 'next', label: 'New password', autoComplete: 'new-password', hint: 'At least 8 characters.' },
  { name: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
]

const PROVIDER_NAMES: Record<string, string> = { GOOGLE: 'Google', APPLE: 'Apple', FACEBOOK: 'Facebook' }

function findProblem(values: typeof EMPTY): Problem | null {
  if (!values.current) return { field: 'current', message: 'Type your current password' }
  if (values.next.length < MIN_LENGTH) return { field: 'next', message: 'Password must be at least 8 characters' }
  if (values.next === values.current) return { field: 'next', message: 'Pick a password you are not using now' }
  if (values.next !== values.confirm) return { field: 'confirm', message: 'Passwords do not match' }
  return null
}

function PasswordForm({ emailAddress }: { emailAddress: string }) {
  const [values, setValues] = useState(EMPTY)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [isRevealed, setIsRevealed] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const { showSuccess } = useToast()
  const change = useApiMutation<void, Error, ChangePasswordParams>({ mutationFn: changePassword })

  const report = (found: Problem) => {
    setProblem(found)
    formRef.current?.querySelector<HTMLInputElement>(`#password-${found.field}`)?.focus()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (change.isPending) return
    const found = findProblem(values)
    if (found) {
      report(found)
      return
    }
    setProblem(null)
    change.mutate(
      { emailAddress, currentPassword: values.current, newPassword: values.next },
      {
        onSuccess: () => {
          setValues(EMPTY)
          setIsRevealed(false)
          showSuccess('Password changed')
        },
        onError: (failure) =>
          report({
            field: failure.message === WRONG_CURRENT_PASSWORD ? 'current' : 'next',
            message:
              failure instanceof DataError ? failure.message : 'Could not change your password. Please try again.',
          }),
      },
    )
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <input type="text" name="username" autoComplete="username" value={emailAddress} readOnly hidden />
      {FIELDS.map(({ name, label, autoComplete, hint }) => {
        const error = problem?.field === name ? problem.message : null
        const noteId = error || hint ? `password-${name}-note` : undefined
        return (
          <div key={name}>
            <label htmlFor={`password-${name}`} className={FIELD_LABEL}>
              {label}
            </label>
            <input
              id={`password-${name}`}
              type={isRevealed ? 'text' : 'password'}
              autoComplete={autoComplete}
              value={values[name]}
              readOnly={change.isPending}
              onChange={(event) => {
                setValues({ ...values, [name]: event.target.value })
                if (error) setProblem(null)
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={noteId}
              className={FIELD_INPUT}
            />
            {error ? (
              <p id={noteId} role="alert" className={FIELD_ERROR}>
                {error}
              </p>
            ) : hint ? (
              <p id={noteId} className="mt-1.5 text-sm text-fg-muted">
                {hint}
              </p>
            ) : null}
          </div>
        )
      })}
      <label className="flex min-h-11 w-fit items-center gap-2.5 text-sm text-fg">
        <input
          type="checkbox"
          checked={isRevealed}
          onChange={(event) => setIsRevealed(event.target.checked)}
          className="h-4 w-4 accent-accent"
        />
        Show passwords
      </label>
      <div>
        <button type="submit" disabled={change.isPending} className={`${SUBMIT_BUTTON} sm:w-auto`}>
          {change.isPending ? 'Changing…' : 'Change password'}
        </button>
        <p className="mt-1.5 text-sm text-fg-muted">You stay signed in here and are signed out on your other devices.</p>
      </div>
    </form>
  )
}

export default function PasswordSection({ user }: { user: AuthUser }) {
  const provider = PROVIDER_NAMES[user.signedInVia] ?? 'another service'

  return (
    <section className="mt-12" aria-labelledby="password-heading">
      <div className="section-head">
        <h2 id="password-heading">Password</h2>
      </div>
      {user.signedInVia === 'DEFAULT' ? (
        <PasswordForm emailAddress={user.emailAddress} />
      ) : (
        <p className="max-w-measure text-base leading-normal text-fg-muted">
          You sign in with {provider}, so there is no password to change here.
        </p>
      )}
    </section>
  )
}
