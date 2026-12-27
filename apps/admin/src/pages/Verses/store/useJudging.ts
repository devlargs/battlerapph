import { create } from 'zustand';
import type { Battle } from '@/api/battles';

/** The battle whose judging is open. */
export const useJudging = create<{
  battle: Battle | null;
  open: (battle: Battle) => void;
  close: () => void;
}>((set) => ({
  battle: null,
  open: (battle) => set({ battle }),
  close: () => set({ battle: null }),
}));
