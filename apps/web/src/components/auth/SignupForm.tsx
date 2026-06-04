import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import { useRegister } from '#/hooks/useRegister'
import { useToast } from '#/hooks/useToast'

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

  const inputClass =
    'w-full p-2.5 text-xs bg-black/40 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-accent tracking-wide'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 max-h-[50vh] overflow-y-auto pr-1 scrollbar-thin">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
            First Name
          </label>
          <input type="text" disabled={isDisabled} className={inputClass} {...register('firstName')} />
          {errors.firstName && (
            <p className="mt-1 text-[10px] text-red-400">{errors.firstName.message}</p>
          )}
        </div>
        <div>
          <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
            Last Name
          </label>
          <input type="text" disabled={isDisabled} className={inputClass} {...register('lastName')} />
          {errors.lastName && (
            <p className="mt-1 text-[10px] text-red-400">{errors.lastName.message}</p>
          )}
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
          Username
        </label>
        <input type="text" disabled={isDisabled} className={`${inputClass} uppercase`} {...register('username')} />
        {errors.username && (
          <p className="mt-1 text-[10px] text-red-400">{errors.username.message}</p>
        )}
      </div>
      <div>
        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
          Email
        </label>
        <input type="email" disabled={isDisabled} className={inputClass} {...register('email')} />
        {errors.email && (
          <p className="mt-1 text-[10px] text-red-400">{errors.email.message}</p>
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
            className={`${inputClass} pr-10`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-[10px] text-red-400">{errors.password.message}</p>
        )}
      </div>
      <div>
        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
          Confirm Password
        </label>
        <div className="relative">
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            disabled={isDisabled}
            className={`${inputClass} pr-10`}
            {...register('confirmPassword')}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-[10px] text-red-400">{errors.confirmPassword.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={registerMutation.isPending || isDisabled}
        className="w-full py-2.5 bg-accent text-black hover:bg-accent/80 font-sans font-black uppercase text-xs tracking-wider transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {registerMutation.isPending || isDisabled ? 'Creating...' : 'Create Account'}
      </button>
    </form>
  )
}
