import { create } from 'zustand'
import { STORAGE } from '#/constants/storage'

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
  token: string | null
  user: AuthUser | null
  setToken: (token: string | null) => void
  setUser: (user: AuthUser | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  setToken: (token) => set({ token }),
  setUser: (user) => set({ user }),
  logout: () =>
    set(() => {
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem(STORAGE.accessToken)
          localStorage.removeItem('user')
        } catch {
          // ignore
        }
      }
      return { token: null, user: null }
    }),
}))
