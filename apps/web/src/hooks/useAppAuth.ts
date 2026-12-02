import { useEffect, useMemo } from 'react'
import { STORAGE } from '#/constants/storage'
import { useGetUserById } from '#/hooks/useGetUserById'
import { useToast } from '#/hooks/useToast'
import { useAuthStore } from '#/store/useAuthStore'
import { getUserIdFromToken } from '#/utils/jwt'

export type NavUser = {
  name: string
  email: string
}

export function useAppAuth() {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const setToken = useAuthStore((s) => s.setToken)
  const setUser = useAuthStore((s) => s.setUser)
  const logout = useAuthStore((s) => s.logout)
  const { showSuccess } = useToast()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const persisted = localStorage.getItem(STORAGE.accessToken)
    if (persisted && !token) {
      setToken(persisted)
    }
  }, [setToken, token])

  useEffect(() => {
    const handleAuthLogout = () => logout()
    window.addEventListener('auth:logout', handleAuthLogout)
    return () => window.removeEventListener('auth:logout', handleAuthLogout)
  }, [logout])

  const userId = useMemo(() => {
    if (!token) return null
    return getUserIdFromToken(token)
  }, [token])

  const { data: userData } = useGetUserById(userId, !!userId && !!token)

  useEffect(() => {
    if (userData?.user) {
      setUser({
        _id: userData.user._id,
        firstName: userData.user.firstName,
        lastName: userData.user.lastName,
        emailAddress: userData.user.emailAddress,
        username: userData.user.username ?? null,
        image: userData.user.image ?? null,
        imageBlurHash: userData.user.imageBlurHash ?? null,
        role: userData.user.role,
        signedInVia: userData.user.signedInVia,
      })
    }
  }, [userData, setUser])

  const navUser: NavUser | null = useMemo(() => {
    if (!user) return null
    const displayName =
      user.username?.trim() ||
      `${user.firstName} ${user.lastName}`.trim() ||
      user.emailAddress
    return {
      name: displayName.toUpperCase(),
      email: user.emailAddress,
    }
  }, [user])

  const handleLogout = () => {
    logout()
    showSuccess('Successfully logged out')
  }

  const isAuthenticated = !!token

  return {
    navUser,
    isAuthenticated,
    handleLogout,
  }
}
