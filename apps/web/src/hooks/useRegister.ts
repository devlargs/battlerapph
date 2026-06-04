import { STORAGE } from '#/constants/storage'
import { register, type RegisterParams } from '#/services/http/auth'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'
import { ApiError } from '#/utils/requestApi'
import { useToast } from '#/hooks/useToast'

export function useRegister(onSuccess?: () => void) {
  const setToken = useAuthStore((s) => s.setToken)
  const { showSuccess, showError } = useToast()

  return useApiMutation<string, Error, RegisterParams>({
    mutationFn: async (params) => {
      try {
        const data = await register(params)
        return data.token
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          const details = error.details as { message?: string } | undefined
          throw new Error(details?.message || 'Registration failed')
        }
        throw error
      }
    },
    onSuccess: (token) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.accessToken, token)
      }
      setToken(token)
      showSuccess('Account created successfully')
      onSuccess?.()
    },
    onError: (error) => {
      showError(error.message || 'Failed to create account. Please try again.')
    },
  })
}
