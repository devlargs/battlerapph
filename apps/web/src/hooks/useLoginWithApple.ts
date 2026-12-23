import { signInWithApple } from '@battlerapph/data'
import { useApiMutation } from '#/utils/query-helpers'
import { useToast } from '#/hooks/useToast'

export function useLoginWithApple() {
  const { showError } = useToast()

  return useApiMutation<void, Error, void>({
    mutationFn: () => signInWithApple(window.location.href),
    onError: (error) => {
      showError(error.message || 'Failed to authenticate with Apple')
    },
  })
}
