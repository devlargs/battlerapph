import { create } from 'zustand';
import { UpdateEmceeInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateEmceeFormInput = UpdateEmceeInput & { _id: string };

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
  rowsPerPage: number;
  setRowsPerPage: (value: number) => void;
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
        rowsPerPage: 10,
      });
    },
    selectedEmceeIds: [],
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    rowsPerPage: 10,
    setRowsPerPage: (value: number) => set({ rowsPerPage: value }),
  };
});
