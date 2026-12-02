import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import { useLogin } from '#/hooks/useLogin'
import { useToast } from '#/hooks/useToast'
import {
  FIELD_ERROR,
  FIELD_INPUT,
  FIELD_LABEL,
  SUBMIT_BUTTON,
} from '#/components/auth/field'

const loginSchema = z.object({
  emailAddress: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormValues = z.infer<typeof loginSchema>

type LoginFormProps = {
  onSuccess?: () => void
  captchaToken: string | null
  isDisabled?: boolean
  onAuthStart?: () => void
  onAuthEnd?: () => void
}

export default function LoginForm({
  onSuccess,
  captchaToken,
  isDisabled = false,
  onAuthStart,
  onAuthEnd,
}: LoginFormProps) {
  const loginMutation = useLogin(onSuccess)
  const { showError } = useToast()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (values: LoginFormValues) => {
    if (!captchaToken) {
      showError('Please wait for the security verification to complete.')
      return
    }

    onAuthStart?.()
    loginMutation.mutate(
      { ...values, captchaToken },
      { onSettled: () => onAuthEnd?.() },
    )
  }

  const isBusy = loginMutation.isPending || isDisabled

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="login-email" className={FIELD_LABEL}>
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          disabled={isDisabled}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.emailAddress)}
          aria-describedby={errors.emailAddress ? 'login-email-error' : undefined}
          className={FIELD_INPUT}
          {...register('emailAddress')}
        />
        {errors.emailAddress ? (
          <p id="login-email-error" role="alert" className={FIELD_ERROR}>
            {errors.emailAddress.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="login-password" className={FIELD_LABEL}>
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            disabled={isDisabled}
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            className={`${FIELD_INPUT} pr-11`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 mt-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-fg-muted transition-colors hover:text-fg"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password ? (
          <p id="login-password-error" role="alert" className={FIELD_ERROR}>
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <button type="submit" disabled={isBusy} className={SUBMIT_BUTTON}>
        {isBusy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
