import { signInWithGoogle } from '#/services/supabase/auth'
import { useApiMutation } from '#/utils/query-helpers'
import { useToast } from '#/hooks/useToast'

export function useLoginWithGoogle() {
  const { showError } = useToast()

  return useApiMutation<void, Error, void>({
    mutationFn: () => signInWithGoogle(window.location.href),
    onError: (error) => {
      showError(error.message || 'Failed to authenticate with Google')
    },
  })
}
