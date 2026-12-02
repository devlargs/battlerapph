import { create } from 'zustand';
import type { UserRole } from '@/types/database';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type AuthStatus = 'loading' | 'signed-in' | 'signed-out';

interface LoginStore {
  status: AuthStatus;
  currentUser: CurrentUser | null;
  setCurrentUser: (user: CurrentUser | null) => void;
}

export const useLoginStore = create<LoginStore>((set) => ({
  status: 'loading',
  currentUser: null,
  setCurrentUser: (currentUser) =>
    set({ currentUser, status: currentUser ? 'signed-in' : 'signed-out' }),
}));

/** The signed-in admin's role, or undefined before the session is known. */
export const useCurrentUserRole = () => useLoginStore((state) => state.currentUser?.role);
