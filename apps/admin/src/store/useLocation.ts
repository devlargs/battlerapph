import { create } from 'zustand';
import { UpdateLocationInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateLocationFormInput = UpdateLocationInput & { _id: string };

type UseLocationStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  updateLocationFormValues: UpdateLocationFormInput;
  setUpdateLocationFormValues: (values: UpdateLocationFormInput) => void;
  resetLocationStore: () => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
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
  };
});
