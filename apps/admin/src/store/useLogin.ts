import { create } from 'zustand';

interface LoginStore {
  currentUser: {
    name: string;
    email: string;
    role: string;
  } | null;
  setCurrentUser: (user: LoginStore['currentUser']) => void;
}

export const useLoginStore = create<LoginStore>((set) => ({
  currentUser: null,
  setCurrentUser: (currentUser) => set({ currentUser }),
}));
