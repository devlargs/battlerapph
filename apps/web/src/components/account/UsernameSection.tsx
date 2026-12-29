import { type FormEvent, useState } from 'react'
import { USERNAME_TAKEN } from '@battlerapph/data'
import { isValidUsername, USERNAME_RULE } from '@battlerapph/utils'

import { FIELD_ERROR, FIELD_INPUT, FIELD_LABEL, SUBMIT_BUTTON } from '#/components/auth/field'
import { useChangeUsername } from '#/hooks/use-account-edits'
import { useToast } from '#/hooks/useToast'

export default function UsernameSection({ username }: { username: string }) {
  const [typed, setTyped] = useState(username)
  const [error, setError] = useState<string | null>(null)
  const change = useChangeUsername()
  const { showSuccess } = useToast()
  const next = typed.trim()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (change.isPending || next === username) return
    if (!isValidUsername(next)) {
      setError(USERNAME_RULE)
      return
    }
    setError(null)
    change.mutate(next, {
      onSuccess: () => {
        setTyped(next)
        showSuccess('Username saved')
      },
      onError: (failure) =>
        setError(failure.message === USERNAME_TAKEN ? USERNAME_TAKEN : 'Could not save your username. Please try again.'),
    })
  }

  return (
    <section className="mt-12" aria-labelledby="username-heading">
      <div className="section-head">
        <h2 id="username-heading">Username</h2>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="account-username" className={FIELD_LABEL}>
          Username
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <input
            id="account-username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={typed}
            disabled={change.isPending}
            onChange={(event) => {
              setTyped(event.target.value)
              setError(null)
            }}
            aria-invalid={Boolean(error)}
            aria-describedby="account-username-note"
            className={`${FIELD_INPUT} min-w-0 sm:flex-1`}
          />
          <button
            type="submit"
            disabled={change.isPending || next === username}
            className={`${SUBMIT_BUTTON} sm:w-auto`}
          >
            {change.isPending ? 'Saving…' : 'Save username'}
          </button>
        </div>
        {error ? (
          <p id="account-username-note" role="alert" className={FIELD_ERROR}>
            {error}
          </p>
        ) : (
          <p id="account-username-note" className="mt-1.5 text-sm text-fg-muted">
            Shown next to what you post. The address of your public page changes with it, so old links to it stop working.
          </p>
        )}
      </form>
    </section>
  )
}
