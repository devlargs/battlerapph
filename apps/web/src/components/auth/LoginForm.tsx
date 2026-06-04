import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import { useLogin } from '#/hooks/useLogin'
import { useToast } from '#/hooks/useToast'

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

  const inputClass =
    'w-full p-2.5 text-xs bg-black/40 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-accent uppercase tracking-wide'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div>
        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
          Email Address
        </label>
        <input
          type="email"
          disabled={isDisabled}
          placeholder="you@example.com"
          className={inputClass}
          {...register('emailAddress')}
        />
        {errors.emailAddress && (
          <p className="mt-1 text-[10px] text-red-400">{errors.emailAddress.message}</p>
        )}
      </div>
      <div>
        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            disabled={isDisabled}
            placeholder="••••••••"
            className={`${inputClass} pr-10`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-[10px] text-red-400">{errors.password.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={loginMutation.isPending || isDisabled}
        className="w-full py-2.5 bg-accent text-black hover:bg-accent/80 font-sans font-black uppercase text-xs tracking-wider transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loginMutation.isPending || isDisabled ? 'Logging in...' : 'Login'}
      </button>
    </form>
  )
}
