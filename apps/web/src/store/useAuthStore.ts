import type { SignedInUser } from '@battlerapph/data'
import { create } from 'zustand'

export type AuthUser = SignedInUser

type AuthState = {
  userId: string | null
  user: AuthUser | null
  isResolved: boolean
  setUserId: (userId: string | null) => void
  setUser: (user: AuthUser | null) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  user: null,
  isResolved: false,
  setUserId: (userId) =>
    set((state) =>
      state.userId === userId && state.isResolved
        ? state
        : { userId, user: userId ? state.user : null, isResolved: true },
    ),
  setUser: (user) => set({ user }),
  reset: () => set({ userId: null, user: null }),
}))
