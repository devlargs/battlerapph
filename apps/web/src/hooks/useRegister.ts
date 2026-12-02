import { signUp, type SignUpParams, type SignUpResult } from '#/services/supabase/auth'
import { useApiMutation } from '#/utils/query-helpers'
import { useToast } from '#/hooks/useToast'

export function useRegister(onSuccess?: () => void) {
  const { showSuccess, showWarning, showError } = useToast()

  return useApiMutation<SignUpResult, Error, SignUpParams>({
    mutationFn: signUp,
    onSuccess: (result) => {
      if (result.usernameTaken) {
        showWarning('Account created. That username was taken, so we picked one for you.')
      } else {
        showSuccess('Account created successfully')
      }
      onSuccess?.()
    },
    onError: (error) => {
      showError(error.message || 'Failed to create account. Please try again.')
    },
  })
}
