import { useEffect, useState } from 'react'

import { useGetUserById } from '#/hooks/useGetUserById'
import { hasStoredSession } from '#/services/supabase/client'
import { useAuthStore } from '#/store/useAuthStore'

export type AccountStatus = 'checking' | 'signed-out' | 'signed-in' | 'failed'

export function useAccountStatus(): AccountStatus {
  const userId = useAuthStore((state) => state.userId)
  const user = useAuthStore((state) => state.user)
  const isResolved = useAuthStore((state) => state.isResolved)
  const [mayHaveSession, setMayHaveSession] = useState(true)
  const { data: profile, isError } = useGetUserById(userId)

  useEffect(() => setMayHaveSession(hasStoredSession()), [])

  if (user) return 'signed-in'
  if (userId) return isError || profile === null ? 'failed' : 'checking'
  return isResolved || !mayHaveSession ? 'signed-out' : 'checking'
}
