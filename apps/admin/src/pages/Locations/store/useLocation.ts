import { create } from 'zustand';
import { UpdateLocationInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type UpdateLocationFormInput = UpdateLocationInput & { _id: string };

type UseLocationStoreProps = CommonPaginationStoreProps & {
  updateLocationFormValues: UpdateLocationFormInput;
  setUpdateLocationFormValues: (values: UpdateLocationFormInput) => void;
  resetLocationStore: () => void;
  sortBy?: string;
  setSortBy: (value?: string) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
};

const initialValues = {
  _id: '',
  name: '',
  address: '',
  imageSource: '',
  phone: '',
  email: '',
  googleEmbedUrl: '',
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
      const newValues = { ...values };
      delete newValues?.updatedBy;

      set({ updateLocationFormValues: values });
    },
    resetLocationStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateLocationFormValues: initialValues,
        searchValue: '',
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
    setSortBy: (sortBy?: string) => set({ sortBy }),
    isCompleteFilter: undefined,
    setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
  };
});
