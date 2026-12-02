import { STORAGE } from '#/constants/storage'
import { login, type LoginParams } from '#/services/http/auth'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'
import { ApiError } from '#/utils/requestApi'
import { useToast } from '#/hooks/useToast'

export function useLogin(onSuccess?: () => void) {
  const setToken = useAuthStore((s) => s.setToken)
  const { showSuccess, showError } = useToast()

  return useApiMutation<string, Error, LoginParams>({
    mutationFn: async (params) => {
      try {
        const data = await login(params)
        return data.token
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          const details = error.details as { message?: string } | undefined
          throw new Error(details?.message || 'Invalid credentials')
        }
        throw error
      }
    },
    onSuccess: (token) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.accessToken, token)
      }
      setToken(token)
      showSuccess('Successfully logged in')
      onSuccess?.()
    },
    onError: (error) => {
      showError(error.message || 'Failed to login. Please try again.')
    },
  })
}
