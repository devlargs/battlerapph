import { create } from 'zustand';
import { UpdateEmceeInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateEmceeFormInput = UpdateEmceeInput & { _id: string };

export type EmceeSortBy = 'createdAt' | 'alias' | 'firstName' | 'lastName';

type UseEmceeStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  updateEmceeFormValues: UpdateEmceeFormInput;
  setUpdateEmceeFormValues: (values: UpdateEmceeFormInput) => void;
  resetEmceeStore: () => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  limit: number;
  setLimit: (value: number) => void;
  page: number;
  setPage: (page: number) => void;
  sortBy?: EmceeSortBy;
  setSortBy: (value?: EmceeSortBy) => void;
  sortOrder?: 'asc' | 'desc';
  setSortOrder: (value?: 'asc' | 'desc') => void;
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
