import { useEffect, useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { isSupabaseConfigured } from '#/config/supabase'
import { useGetUserById } from '#/hooks/useGetUserById'
import { useToast } from '#/hooks/useToast'
import { signOut } from '@battlerapph/data'
import { ACCOUNT_BLOCKED_MESSAGE, accountInitials } from '@battlerapph/utils'
import { watchAuth } from '#/services/auth-watch'
import { onAccountBlocked, takeBlockedSignInReturn } from '#/services/blocked-account'
import { useAuthStore } from '#/store/useAuthStore'

const SIGNED_OUT_BLOCKED = 'Your account has been blocked, so you have been signed out.'

export type NavUser = {
  name: string
  email: string
  image: string | null
  initials: string
}

export function useAppAuth() {
  const userId = useAuthStore((s) => s.userId)
  const user = useAuthStore((s) => s.user)
  const setUserId = useAuthStore((s) => s.setUserId)
  const setUser = useAuthStore((s) => s.setUser)
  const reset = useAuthStore((s) => s.reset)
  const { showSuccess, showError } = useToast()
  const queryClient = useQueryClient()
  const router = useRouter()

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    return watchAuth(setUserId)
  }, [setUserId])

  useEffect(() => {
    if (takeBlockedSignInReturn()) showError(ACCOUNT_BLOCKED_MESSAGE)
  }, [showError])

  useEffect(
    () =>
      onAccountBlocked(() => {
        reset()
        showError(SIGNED_OUT_BLOCKED)
        void queryClient.invalidateQueries()
        void router.invalidate()
      }),
    [queryClient, reset, router, showError],
  )

  const { data: profile } = useGetUserById(userId, !!userId)

  useEffect(() => {
    if (profile) setUser(profile)
  }, [profile, setUser])

  const navUser: NavUser | null = useMemo(() => {
    if (!user) return null
    const displayName =
      user.username?.trim() ||
      `${user.firstName} ${user.lastName}`.trim() ||
      user.emailAddress
    return {
      name: displayName,
      email: user.emailAddress,
      image: user.image?.trim() || null,
      initials: accountInitials({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.emailAddress,
      }),
    }
  }, [user])

  const handleLogout = async () => {
    try {
      await signOut()
      reset()
      showSuccess('Successfully logged out')
    } catch {
      showError('Could not log out. Please try again.')
    }
  }

  return {
    navUser,
    isAuthenticated: !!userId,
    handleLogout,
  }
}
