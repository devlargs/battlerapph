import { create } from 'zustand';
import { UpdateBattleInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type BattleSortBy = 'createdAt' | 'name' | 'event';
export type UpdateBattleFormInput = UpdateBattleInput & { _id: string };

type UseBattleStoreProps = CommonPaginationStoreProps & {
  updateBattleFormValues: UpdateBattleFormInput;
  setUpdateBattleFormValues: (values: UpdateBattleFormInput) => void;
  resetBattleStore: () => void;
  sortBy?: BattleSortBy;
  setSortBy: (value?: BattleSortBy) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
};

const initialValues: UpdateBattleFormInput = {
  _id: '',
  emcees: [],
  event: '',
  promo: false,
  winners: [],
  youtubeVideoUrls: [],
  isComplete: false,
};

export const useBattle = create<UseBattleStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateBattleFormValues: initialValues,
    setUpdateBattleFormValues: (values: UpdateBattleFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;

      set({ updateBattleFormValues: values });
    },
    resetBattleStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateBattleFormValues: initialValues,
        searchValue: '',
      });
    },
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    limit: 10,
    setLimit: (value: number) => set({ limit: value }),
    page: 1,
    setPage: (page: number) => set({ page }),
    setSortOrder: (value?: 'asc' | 'desc') => set({ sortOrder: value }),
    sortBy: undefined,
    setSortBy: (sortBy?: BattleSortBy) => set({ sortBy }),
    isCompleteFilter: undefined,
    setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
  };
});
