import { create } from 'zustand';

type UseSettingsProps = {
  menuCollapsed: boolean;
  setMenuCollapsed: (collapsed: boolean) => void;
};

export const useSettings = create<UseSettingsProps>((set) => ({
  menuCollapsed: false,
  setMenuCollapsed: (collapsed) => set({ menuCollapsed: collapsed }),
}));
