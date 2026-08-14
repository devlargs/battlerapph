import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import { useRegister } from '#/hooks/useRegister'
import { useToast } from '#/hooks/useToast'
import {
  FIELD_ERROR,
  FIELD_INPUT,
  FIELD_LABEL,
  SUBMIT_BUTTON,
} from '#/components/auth/field'

const signupSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    username: z.string().min(1, 'Username is required'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type SignupFormValues = z.infer<typeof signupSchema>

type SignupFormProps = {
  onSuccess?: () => void
  captchaToken: string | null
  isDisabled?: boolean
  onAuthStart?: () => void
  onAuthEnd?: () => void
}

const REVEAL_BUTTON =
  'absolute right-2 top-1/2 mt-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-fg-muted transition-colors hover:text-fg'

export default function SignupForm({
  onSuccess,
  captchaToken,
  isDisabled = false,
  onAuthStart,
  onAuthEnd,
}: SignupFormProps) {
  const registerMutation = useRegister(onSuccess)
  const { showError } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = (values: SignupFormValues) => {
    if (!captchaToken) {
      showError('Please wait for the security verification to complete.')
      return
    }

    onAuthStart?.()
    registerMutation.mutate(
      {
        emailAddress: values.email,
        username: values.username,
        firstName: values.firstName,
        lastName: values.lastName,
        password: values.password,
        confirmPassword: values.confirmPassword,
        captchaToken,
      },
      { onSettled: () => onAuthEnd?.() },
    )
  }

  const isBusy = registerMutation.isPending || isDisabled

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="scrollbar-thin max-h-[50vh] space-y-4 overflow-y-auto pr-1"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="signup-first" className={FIELD_LABEL}>
            First name
          </label>
          <input
            id="signup-first"
            type="text"
            autoComplete="given-name"
            disabled={isDisabled}
            aria-invalid={Boolean(errors.firstName)}
            className={FIELD_INPUT}
            {...register('firstName')}
          />
          {errors.firstName ? (
            <p role="alert" className={FIELD_ERROR}>
              {errors.firstName.message}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="signup-last" className={FIELD_LABEL}>
            Last name
          </label>
          <input
            id="signup-last"
            type="text"
            autoComplete="family-name"
            disabled={isDisabled}
            aria-invalid={Boolean(errors.lastName)}
            className={FIELD_INPUT}
            {...register('lastName')}
          />
          {errors.lastName ? (
            <p role="alert" className={FIELD_ERROR}>
              {errors.lastName.message}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="signup-username" className={FIELD_LABEL}>
          Username
        </label>
        <input
          id="signup-username"
          type="text"
          autoComplete="username"
          disabled={isDisabled}
          aria-invalid={Boolean(errors.username)}
          className={FIELD_INPUT}
          {...register('username')}
        />
        {errors.username ? (
          <p role="alert" className={FIELD_ERROR}>
            {errors.username.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="signup-email" className={FIELD_LABEL}>
          Email address
        </label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          disabled={isDisabled}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          className={FIELD_INPUT}
          {...register('email')}
        />
        {errors.email ? (
          <p role="alert" className={FIELD_ERROR}>
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="signup-password" className={FIELD_LABEL}>
          Password
        </label>
        <div className="relative">
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            disabled={isDisabled}
            aria-invalid={Boolean(errors.password)}
            className={`${FIELD_INPUT} pr-11`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className={REVEAL_BUTTON}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password ? (
          <p role="alert" className={FIELD_ERROR}>
            {errors.password.message}
          </p>
        ) : (
          <p className="mt-1.5 text-2xs text-fg-subtle">At least 8 characters.</p>
        )}
      </div>

      <div>
        <label htmlFor="signup-confirm" className={FIELD_LABEL}>
          Confirm password
        </label>
        <div className="relative">
          <input
            id="signup-confirm"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            disabled={isDisabled}
            aria-invalid={Boolean(errors.confirmPassword)}
            className={`${FIELD_INPUT} pr-11`}
            {...register('confirmPassword')}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((p) => !p)}
            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            className={REVEAL_BUTTON}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.confirmPassword ? (
          <p role="alert" className={FIELD_ERROR}>
            {errors.confirmPassword.message}
          </p>
        ) : null}
      </div>

      <button type="submit" disabled={isBusy} className={SUBMIT_BUTTON}>
        {isBusy ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  )
}
