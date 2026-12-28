import '#/integrations/zod/jitless'
import { useState } from 'react'
import { useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import { setOwnPassword } from '@battlerapph/data'
import { FIELD_ERROR, FIELD_INPUT, FIELD_LABEL, SUBMIT_BUTTON } from '#/components/auth/field'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'

export const PASSWORD_CHANGED_MESSAGE = 'Your password has been changed'

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password can have at most 72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type PasswordFormValues = z.infer<typeof passwordSchema>

const QUIET_BUTTON =
  'flex h-11 w-full items-center justify-center whitespace-nowrap px-4 font-display text-lg font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto'

const OPEN_BUTTON = `${QUIET_BUTTON} border border-line-strong text-fg hover:border-fg hover:bg-surface`

const CANCEL_BUTTON = `${QUIET_BUTTON} text-fg-muted hover:text-fg`

type PasswordFieldProps = {
  id: string
  label: string
  registration: UseFormRegisterReturn
  error?: string
  hint?: string
  autoFocus?: boolean
}

function PasswordField({ id, label, registration, error, hint, autoFocus }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye
  const message = error ?? hint
  const messageId = `${id}-message`

  return (
    <div>
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isVisible ? 'text' : 'password'}
          autoComplete="new-password"
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className={`${FIELD_INPUT} pr-12`}
          {...registration}
        />
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center text-fg-muted transition-colors hover:text-fg"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {message ? (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={error ? FIELD_ERROR : 'mt-1.5 text-sm text-fg-subtle'}
        >
          {message}
        </p>
      ) : null}
    </div>
  )
}

type SetPasswordFormProps = {
  email: string
  onChanged: () => void
  onCancel: () => void
}

function SetPasswordForm({ email, onChanged, onCancel }: SetPasswordFormProps) {
  const { mutate, isPending, error } = useApiMutation<void, Error, string>({
    mutationFn: setOwnPassword,
    onSuccess: onChanged,
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordFormValues>({ resolver: zodResolver(passwordSchema) })

  return (
    <form
      onSubmit={handleSubmit(({ password }) => {
        if (!isPending) mutate(password)
      })}
      noValidate
      className="space-y-4"
    >
      <p className="text-sm leading-normal text-fg-muted">
        For your own account, <span className="break-words font-semibold text-fg">{email}</span>
      </p>
      <input type="text" autoComplete="username" value={email} readOnly hidden />
      <PasswordField
        id="set-password-new"
        label="New password"
        hint="At least 8 characters."
        autoFocus
        registration={register('password')}
        error={errors.password?.message}
      />
      <PasswordField
        id="set-password-confirm"
        label="Confirm new password"
        registration={register('confirmPassword')}
        error={errors.confirmPassword?.message}
      />
      {error ? (
        <p role="alert" className={FIELD_ERROR}>
          {error.message}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="submit" disabled={isPending} className={`${SUBMIT_BUTTON} sm:w-auto`}>
          {isPending ? 'Saving…' : 'Save password'}
        </button>
        <button type="button" onClick={onCancel} disabled={isPending} className={CANCEL_BUTTON}>
          Cancel
        </button>
      </div>
    </form>
  )
}

type View = 'idle' | 'open' | 'cancelled' | 'changed'

export default function SetPasswordSection() {
  const user = useAuthStore((state) => state.user)
  const [view, setView] = useState<View>('idle')

  if (user?.role !== 'superadmin') return null

  return (
    <section className="mt-12">
      <div className="section-head">
        <h2>Password</h2>
      </div>

      {view === 'changed' ? (
        <p
          role="status"
          className="mb-4 border-l-[3px] border-accent bg-accent-soft px-4 py-3 text-sm text-fg"
        >
          {PASSWORD_CHANGED_MESSAGE}
        </p>
      ) : null}

      {view === 'open' ? (
        <SetPasswordForm
          email={user.emailAddress}
          onChanged={() => setView('changed')}
          onCancel={() => setView('cancelled')}
        />
      ) : (
        <button
          type="button"
          autoFocus={view !== 'idle'}
          onClick={() => setView('open')}
          className={OPEN_BUTTON}
        >
          Set new password
        </button>
      )}
    </section>
  )
}
