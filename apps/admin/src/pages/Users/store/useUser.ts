import { create } from 'zustand';
import { UpdateUserInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateUserFormInput = UpdateUserInput & { _id: string };

type UseUserStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  updateUserFormValues: UpdateUserFormInput;
  setUpdateUserFormValues: (values: UpdateUserFormInput) => void;
  resetUserStore: () => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
};

const initialValues: UpdateUserFormInput = {
  _id: '',
  username: '',
  firstName: '',
  lastName: '',
  image: '',
  role: '',
  emailAddress: '',
};

export const useUser = create<UseUserStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (drawerType: DrawerType) => set({ drawerType }),
    updateUserFormValues: { ...initialValues },
    setUpdateUserFormValues: (values: UpdateUserFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;
      set({ updateUserFormValues: newValues });
    },
    resetUserStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateUserFormValues: { ...initialValues },
        searchValue: '',
      });
    },
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
  };
});
