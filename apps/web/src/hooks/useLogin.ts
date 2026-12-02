import { signInWithPassword, type SignInParams } from '#/services/supabase/auth'
import { useApiMutation } from '#/utils/query-helpers'
import { useToast } from '#/hooks/useToast'

export function useLogin(onSuccess?: () => void) {
  const { showSuccess, showError } = useToast()

  return useApiMutation<void, Error, SignInParams>({
    mutationFn: signInWithPassword,
    onSuccess: () => {
      showSuccess('Successfully logged in')
      onSuccess?.()
    },
    onError: (error) => {
      showError(error.message || 'Failed to login. Please try again.')
    },
  })
}
