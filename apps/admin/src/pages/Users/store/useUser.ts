import { create } from 'zustand';
import type { UserRole } from '@/types/database';

type DrawerType = 'create' | 'update';

export interface UpdateUserFormInput {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  emailAddress: string;
  role: UserRole | '';
}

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
  id: '',
  username: '',
  firstName: '',
  lastName: '',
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
      set({ updateUserFormValues: { ...values } });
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
