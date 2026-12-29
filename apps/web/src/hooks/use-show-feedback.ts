import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  LAST_UPDATED_BY_QUERY_KEY,
  type SignedInUser,
  updateShowFeedback,
  USER_FEEDBACK_QUERY_KEY,
} from '@battlerapph/data'

import { useToast } from '#/hooks/useToast'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'

export function useShowFeedback() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const { showError } = useToast()

  const apply = useCallback(
    (account: SignedInUser, showFeedback: boolean) => {
      const next = { ...account, showFeedback }
      setUser(next)
      queryClient.setQueryData(['getUserById', account._id], next)
    },
    [queryClient, setUser],
  )

  const { mutate, isPending } = useApiMutation({
    mutationFn: updateShowFeedback,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: USER_FEEDBACK_QUERY_KEY })
      queryClient.removeQueries({ queryKey: LAST_UPDATED_BY_QUERY_KEY })
    },
    onError: (_error, value) => {
      const current = useAuthStore.getState().user
      if (current && current._id === user?._id) apply(current, !value)
      showError('Could not save this setting. Please try again.')
    },
  })

  const toggle = () => {
    if (!user || isPending) return
    apply(user, !user.showFeedback)
    mutate(!user.showFeedback)
  }

  return { user, showFeedback: user?.showFeedback === true, toggle }
}
