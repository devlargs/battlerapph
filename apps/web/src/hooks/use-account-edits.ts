import { useQueryClient } from '@tanstack/react-query'
import {
  LAST_UPDATED_BY_QUERY_KEY,
  removeProfilePicture,
  type SignedInUser,
  updateUsername,
  uploadProfilePicture,
  USER_FEEDBACK_QUERY_KEY,
} from '@battlerapph/data'

import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation } from '#/utils/query-helpers'

function useApplyToAccount() {
  const queryClient = useQueryClient()

  return (change: Partial<SignedInUser>) => {
    const { user, setUser } = useAuthStore.getState()
    if (!user) return
    const next = { ...user, ...change }
    setUser(next)
    queryClient.setQueryData(['getUserById', user._id], next)
  }
}

export function useUploadPicture() {
  const applyToAccount = useApplyToAccount()
  return useApiMutation<string, Error, Blob>({
    mutationFn: uploadProfilePicture,
    onSuccess: (image) => applyToAccount({ image }),
  })
}

export function useRemovePicture() {
  const applyToAccount = useApplyToAccount()
  return useApiMutation<void, Error>({
    mutationFn: removeProfilePicture,
    onSuccess: () => applyToAccount({ image: null }),
  })
}

export function useChangeUsername() {
  const queryClient = useQueryClient()
  const applyToAccount = useApplyToAccount()
  return useApiMutation<void, Error, string>({
    mutationFn: updateUsername,
    onSuccess: (_result, username) => {
      applyToAccount({ username })
      queryClient.removeQueries({ queryKey: USER_FEEDBACK_QUERY_KEY })
      queryClient.removeQueries({ queryKey: LAST_UPDATED_BY_QUERY_KEY })
    },
  })
}
