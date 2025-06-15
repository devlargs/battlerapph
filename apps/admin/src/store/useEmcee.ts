import { create } from 'zustand';
import { UpdateEmceeInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type UpdateEmceeFormInput = UpdateEmceeInput & { _id: string };
export type EmceeSortBy = 'createdAt' | 'alias' | 'firstName' | 'lastName';

type UseEmceeStoreProps = CommonPaginationStoreProps & {
  // emcee specific
  updateEmceeFormValues: UpdateEmceeFormInput;
  setUpdateEmceeFormValues: (values: UpdateEmceeFormInput) => void;
  resetEmceeStore: () => void;
  sortBy?: EmceeSortBy;
  setSortBy: (value?: EmceeSortBy) => void;
};

const initialValues: UpdateEmceeFormInput = {
  _id: '',
  firstName: '',
  lastName: '',
  alias: '',
  image: '',
  shortDescription: '',
  longDescription: '',
  accolades: [],
  imageSource: '',
};

export const useEmcee = create<UseEmceeStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateEmceeFormValues: initialValues,
    setUpdateEmceeFormValues: (values: UpdateEmceeFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;

      set({ updateEmceeFormValues: values });
    },
    resetEmceeStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateEmceeFormValues: initialValues,
        searchValue: '',
      });
    },
    selectedEmceeIds: [],
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    limit: 10,
    setLimit: (limit: number) => set({ limit }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortBy: undefined,
    setSortBy: (sortBy?: EmceeSortBy) => set({ sortBy }),
    sortOrder: undefined,
    setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
  };
});
