import { create } from 'zustand';
import { UpdateReppinInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type UpdateReppinFormInput = UpdateReppinInput & { _id: string };
export type ReppinSortBy = 'createdAt' | 'name';

type UseReppinStoreProps = CommonPaginationStoreProps & {
  updateReppinFormValues: UpdateReppinFormInput;
  setUpdateReppinFormValues: (values: UpdateReppinFormInput) => void;
  resetReppinStore: () => void;
  sortBy?: ReppinSortBy;
  setSortBy: (value?: ReppinSortBy) => void;
};

const values = {
  _id: '',
  name: '',
  imageSource: '',
};

export const useReppin = create<UseReppinStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateReppinFormValues: values,
    setUpdateReppinFormValues: (values: UpdateReppinFormInput) => {
      set({ updateReppinFormValues: values });
    },
    resetReppinStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateReppinFormValues: values,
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
    setSortBy: (sortBy?: ReppinSortBy) => set({ sortBy }),
  };
});
