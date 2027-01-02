import { create } from 'zustand';
import type { MultiSoundSortBy } from '@/api/multiSounds';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type { MultiSoundSortBy };
/** As typed: syllables "cha-os", sounds "E-O". */
export type UpdateMultiSoundFormInput = {
  id: string;
  phrase: string;
  syllables: string;
  sounds: string;
  note: string;
};

type UseMultiSoundStoreProps = CommonPaginationStoreProps & {
  updateFormValues: UpdateMultiSoundFormInput;
  setUpdateFormValues: (values: UpdateMultiSoundFormInput) => void;
  resetMultiSoundStore: () => void;
  sortBy?: MultiSoundSortBy;
  setSortBy: (value?: MultiSoundSortBy) => void;
};

const values = {
  id: '',
  phrase: '',
  syllables: '',
  sounds: '',
  note: '',
};

export const useMultiSound = create<UseMultiSoundStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateFormValues: values,
    setUpdateFormValues: (values: UpdateMultiSoundFormInput) => {
      set({ updateFormValues: values });
    },
    resetMultiSoundStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateFormValues: values,
      });
    },
    searchValue: '',
    setSearchValue: (searchValue: string) => set({ searchValue }),
    limit: 10,
    setLimit: (limit: number) => set({ limit }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortOrder: undefined,
    setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
    sortBy: undefined,
    setSortBy: (sortBy?: MultiSoundSortBy) => set({ sortBy }),
  };
});
