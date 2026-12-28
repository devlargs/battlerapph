import { useQueryClient } from '@tanstack/react-query'
import { signUp, type SignUpParams, type SignUpResult } from '@battlerapph/data'
import { useApiMutation } from '#/utils/query-helpers'
import { useToast } from '#/hooks/useToast'

export function useRegister(onSuccess?: () => void) {
  const queryClient = useQueryClient()
  const { showSuccess, showWarning, showError } = useToast()

  return useApiMutation<SignUpResult, Error, SignUpParams>({
    mutationFn: signUp,
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ['getUserById'] })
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
