import { create } from 'zustand';
import type { LeagueSortBy } from '@/api/leagues';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type { LeagueSortBy };
export type UpdateLeagueFormInput = {
  id: string;
  name: string;
  about: string;
  facebook: string;
  twitter: string;
  instagram: string;
  website: string;
  imageSource: string;
  image?: string | null;
  founderIds: string[];
  isComplete: boolean;
};

type UseLeagueStoreProps = CommonPaginationStoreProps & {
  updateLeagueFormValues: UpdateLeagueFormInput;
  setUpdateLeagueFormValues: (values: UpdateLeagueFormInput) => void;
  resetLeagueStore: () => void;
  sortBy?: LeagueSortBy;
  setSortBy: (value?: LeagueSortBy) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
};

const values: UpdateLeagueFormInput = {
  id: '',
  name: '',
  about: '',
  facebook: '',
  twitter: '',
  instagram: '',
  website: '',
  imageSource: '',
  founderIds: [],
  isComplete: false,
};

export const useLeague = create<UseLeagueStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateLeagueFormValues: values,
    setUpdateLeagueFormValues: (values: UpdateLeagueFormInput) => {
      set({ updateLeagueFormValues: values });
    },
    resetLeagueStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateLeagueFormValues: values,
        searchValue: '',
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
    setSortBy: (sortBy?: LeagueSortBy) => set({ sortBy }),
    isCompleteFilter: undefined,
    setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
  };
});
