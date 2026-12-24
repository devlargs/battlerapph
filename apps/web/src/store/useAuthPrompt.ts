import { create } from 'zustand'

type AuthPromptState = {
  isOpen: boolean
  show: () => void
  hide: () => void
}

export const useAuthPrompt = create<AuthPromptState>((set) => ({
  isOpen: false,
  show: () => set({ isOpen: true }),
  hide: () => set({ isOpen: false }),
}))
