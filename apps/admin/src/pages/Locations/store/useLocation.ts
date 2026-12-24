import { create } from 'zustand';
import type { LocationSortBy } from '@/api/locations';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type UpdateLocationFormInput = {
  id: string;
  name: string;
  address: string;
  imageSource: string;
  image?: string | null;
  phone: string;
  email: string;
  googleEmbedUrl: string;
  googleMapsUrl: string;
  province: string;
  isComplete: boolean;
};

type UseLocationStoreProps = CommonPaginationStoreProps & {
  updateLocationFormValues: UpdateLocationFormInput;
  setUpdateLocationFormValues: (values: UpdateLocationFormInput) => void;
  resetLocationStore: () => void;
  sortBy?: LocationSortBy;
  setSortBy: (value?: LocationSortBy) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
};

const initialValues: UpdateLocationFormInput = {
  id: '',
  name: '',
  address: '',
  imageSource: '',
  phone: '',
  email: '',
  googleEmbedUrl: '',
  googleMapsUrl: '',
  province: '',
  isComplete: false,
};

export const useLocation = create<UseLocationStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateLocationFormValues: initialValues,
    setUpdateLocationFormValues: (values: UpdateLocationFormInput) => {
      set({ updateLocationFormValues: values });
    },
    resetLocationStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateLocationFormValues: initialValues,
      });
    },
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    limit: 10,
    setLimit: (limit: number) => set({ limit }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortOrder: undefined,
    setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
    sortBy: undefined,
    setSortBy: (sortBy?: LocationSortBy) => set({ sortBy }),
    isCompleteFilter: undefined,
    setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
  };
});
