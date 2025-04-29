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
};

export const useLocation = create<UseLocationStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateLocationFormValues: {
      _id: '',
      name: '',
      address: '',
      latitude: 0,
      longitude: 0,
    },
    setUpdateLocationFormValues: (values: UpdateLocationFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;

      set({ updateLocationFormValues: values });
    },
    resetLocationStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateLocationFormValues: {
          _id: '',
          name: '',
          address: '',
          latitude: 0,
          longitude: 0,
        },
      });
    },
  };
});
