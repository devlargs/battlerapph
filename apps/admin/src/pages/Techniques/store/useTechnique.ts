import { create } from 'zustand';
import { UpdateTechniqueInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type UpdateTechniqueFormInput = UpdateTechniqueInput & { _id: string };
export type TechniqueSortBy = 'createdAt' | 'name';

type UseTechniqueStoreProps = CommonPaginationStoreProps & {
  updateTechniqueFormValues: UpdateTechniqueFormInput;
  setUpdateTechniqueFormValues: (values: UpdateTechniqueFormInput) => void;
  resetTechniqueStore: () => void;
  sortBy?: TechniqueSortBy;
  setSortBy: (value?: TechniqueSortBy) => void;
};

const values = {
  _id: '',
  name: '',
};

export const useTechnique = create<UseTechniqueStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateTechniqueFormValues: values,
    setUpdateTechniqueFormValues: (values: UpdateTechniqueFormInput) => {
      set({ updateTechniqueFormValues: values });
    },
    resetTechniqueStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateTechniqueFormValues: values,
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
    setSortBy: (sortBy?: TechniqueSortBy) => set({ sortBy }),
  };
});
