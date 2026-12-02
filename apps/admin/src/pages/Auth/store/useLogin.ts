import { create } from 'zustand';

interface CurrentUser {
    name: string;
    email: string;
    id: string;
    role: string;
}

interface LoginStore {
    currentUser: CurrentUser | null;
    setCurrentUser: (user: CurrentUser | null) => void;
}

export const useLoginStore = create<LoginStore>((set) => ({
    currentUser: null,
    setCurrentUser: (currentUser) => set({ currentUser }),
}));
