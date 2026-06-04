import { STORAGE } from '#/constants/storage'
import {
  loginWithGoogle,
  signInWithGoogle,
  type LoginWithGoogleParams,
} from '#/services/http/auth'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'
import { ApiError } from '#/utils/requestApi'
import { useToast } from '#/hooks/useToast'

type GoogleAuthMode = 'login' | 'signup'

interface GoogleAuthParams {
  idToken: string
}

export function useLoginWithGoogle(
  onClose?: () => void,
  mode: GoogleAuthMode = 'login',
) {
  const setToken = useAuthStore((s) => s.setToken)
  const { showSuccess, showError } = useToast()

  return useApiMutation<string, Error, GoogleAuthParams>({
    mutationFn: async ({ idToken }) => {
      const params: LoginWithGoogleParams = { idToken }

      try {
        if (mode === 'login') {
          const data = await loginWithGoogle(params)
          return data.token
        }
        const data = await signInWithGoogle(params)
        return data.token
      } catch (error: unknown) {
        const apiError = error instanceof ApiError ? error : null
        const errorDetails = apiError?.details as { message?: string } | undefined

        if (mode === 'login' && apiError?.status === 404) {
          try {
            const data = await signInWithGoogle(params)
            return data.token
          } catch (signupError: unknown) {
            const signupApiError =
              signupError instanceof ApiError ? signupError : null
            const signupDetails = signupApiError?.details as
              | { message?: string }
              | undefined
            throw new Error(
              signupDetails?.message || 'Failed to sign up with Google',
            )
          }
        }

        if (mode === 'signup' && apiError?.status === 409) {
          try {
            const data = await loginWithGoogle(params)
            return data.token
          } catch (loginError: unknown) {
            const loginApiError =
              loginError instanceof ApiError ? loginError : null
            const loginDetails = loginApiError?.details as
              | { message?: string }
              | undefined
            throw new Error(
              loginDetails?.message || 'Failed to login with Google',
            )
          }
        }

        throw new Error(
          errorDetails?.message || 'Google authentication failed',
        )
      }
    },
    onSuccess: (token) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.accessToken, token)
      }
      setToken(token)
      showSuccess(
        mode === 'login'
          ? 'Successfully logged in'
          : 'Account created successfully',
      )
      onClose?.()
    },
    onError: (error) => {
      showError(error.message || 'Failed to authenticate with Google')
    },
  })
}
