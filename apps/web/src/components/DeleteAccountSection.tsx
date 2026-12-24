import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { ACCOUNT_DELETE_STAFF, DataError, deleteAccount, isUsernameConfirmed } from '@battlerapph/data'
import { FIELD_ERROR, FIELD_INPUT, FIELD_LABEL } from '#/components/auth/field'
import { useAuthStore } from '#/store/useAuthStore'

export const STAFF_DELETE_MESSAGE = 'Ask a superadmin to change your role before deleting your account.'
export const DELETE_FAILED_MESSAGE = 'Could not delete your account. Please try again.'
export const ACCOUNT_DELETED_MESSAGE = 'Your account has been deleted'

const DELETE_BUTTON =
  'flex h-11 w-full items-center justify-center whitespace-nowrap border border-destructive px-4 font-display text-lg font-bold uppercase tracking-[0.04em] text-destructive transition-colors duration-[--dur-fast] ease-out hover:bg-destructive hover:text-destructive-fg active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-destructive sm:w-auto'

const CANCEL_BUTTON =
  'flex h-11 w-full items-center justify-center whitespace-nowrap px-4 font-display text-lg font-bold uppercase tracking-[0.04em] text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:text-fg active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto'

function failureMessage(error: unknown): string {
  if (!(error instanceof DataError)) return DELETE_FAILED_MESSAGE
  if (error.message === ACCOUNT_DELETE_STAFF) return STAFF_DELETE_MESSAGE
  return error.message
}

export default function DeleteAccountSection() {
  const user = useAuthStore((state) => state.user)
  const reset = useAuthStore((state) => state.reset)
  const [isOpen, setIsOpen] = useState(false)
  const [wasCancelled, setWasCancelled] = useState(false)
  const [typed, setTyped] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDeleted, setIsDeleted] = useState(false)

  if (isDeleted) {
    return (
      <section className="mt-12">
        <p role="status" className="border-l-[3px] border-accent bg-accent-soft px-4 py-3 text-sm text-fg">
          {ACCOUNT_DELETED_MESSAGE}
        </p>
      </section>
    )
  }

  if (!user) return null

  const username = user.username ?? ''
  const canDelete = isUsernameConfirmed(typed, username) && !isDeleting

  const handleCancel = () => {
    setTyped('')
    setError(null)
    setWasCancelled(true)
    setIsOpen(false)
  }

  const handleDelete = async () => {
    if (!canDelete) return
    setIsDeleting(true)
    setError(null)
    try {
      await deleteAccount(username)
      setIsDeleted(true)
      reset()
    } catch (failure) {
      setError(failureMessage(failure))
    } finally {
      setIsDeleting(false)
    }
  }

  if (!isOpen) {
    return (
      <section className="mt-12">
        <div className="section-head">
          <h2>Delete account</h2>
        </div>
        <button
          type="button"
          autoFocus={wasCancelled}
          onClick={() => setIsOpen(true)}
          className={DELETE_BUTTON}
        >
          Delete account
        </button>
      </section>
    )
  }

  return (
    <section className="mt-12">
      <div className="section-head">
        <h2>Delete account</h2>
      </div>

      <div className="border border-destructive/50 border-l-[3px] border-l-destructive bg-destructive-soft p-4 sm:p-5">
        <p className="flex items-center gap-2 text-base font-semibold text-fg">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          This cannot be undone
        </p>
        <p className="mt-1.5 text-sm leading-normal text-fg-muted">
          Your sign-in and profile are removed, along with every annotation you wrote. Feedback you sent
          stays, without your name.
        </p>

        <form
          className="mt-4"
          onSubmit={(event) => {
            event.preventDefault()
            void handleDelete()
          }}
        >
          <label htmlFor="delete-account-username" className={FIELD_LABEL}>
            Type <span className="font-mono text-destructive">{username}</span> to confirm
          </label>
          <input
            id="delete-account-username"
            type="text"
            autoFocus
            autoComplete="off"
            value={typed}
            disabled={isDeleting}
            onChange={(event) => setTyped(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'delete-account-error' : undefined}
            className={FIELD_INPUT}
          />
          {error ? (
            <p id="delete-account-error" role="alert" className={FIELD_ERROR}>
              {error}
            </p>
          ) : null}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="submit" disabled={!canDelete} className={DELETE_BUTTON}>
              {isDeleting ? 'Deleting…' : 'Delete account'}
            </button>
            <button type="button" onClick={handleCancel} disabled={isDeleting} className={CANCEL_BUTTON}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
