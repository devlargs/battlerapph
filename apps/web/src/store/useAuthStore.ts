import { create } from 'zustand'

export type AuthUser = {
  _id: string
  firstName: string
  lastName: string
  emailAddress: string
  username?: string | null
  image?: string | null
  imageBlurHash?: string | null
  role: string
  signedInVia: string
}

type AuthState = {
  userId: string | null
  user: AuthUser | null
  setUserId: (userId: string | null) => void
  setUser: (user: AuthUser | null) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  user: null,
  setUserId: (userId) =>
    set((state) => (state.userId === userId ? state : { userId, user: userId ? state.user : null })),
  setUser: (user) => set({ user }),
  reset: () => set({ userId: null, user: null }),
}))
