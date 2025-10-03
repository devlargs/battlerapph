import { create } from 'zustand';

type UseSiteSettingsProps = {
    openViewModal: boolean;
    setOpenViewModal: (open: boolean) => void;
    openUpdateModal: boolean;
    setOpenUpdateModal: (open: boolean) => void;
    selectedSiteSetting: any;
    setSelectedSiteSetting: (siteSetting: any) => void;
    resetSiteSettingsStore: () => void;
};

export const useSiteSettings = create<UseSiteSettingsProps>((set) => ({
    openViewModal: false,
    setOpenViewModal: (open) => set({ openViewModal: open }),
    openUpdateModal: false,
    setOpenUpdateModal: (open) => set({ openUpdateModal: open }),
    selectedSiteSetting: null,
    setSelectedSiteSetting: (siteSetting) => set({ selectedSiteSetting: siteSetting }),
    resetSiteSettingsStore: () => {
        set({
            openViewModal: false,
            openUpdateModal: false,
            selectedSiteSetting: null,
        });
    },
}));
