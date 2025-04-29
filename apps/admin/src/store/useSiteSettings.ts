import { create } from 'zustand';

type UseSiteSettingsProps = {
  menuCollapsed: boolean;
  setMenuCollapsed: (collapsed: boolean) => void;
};

export const useSiteSettings = create<UseSiteSettingsProps>((set) => ({
  menuCollapsed: false,
  setMenuCollapsed: (collapsed) => set({ menuCollapsed: collapsed }),
}));
