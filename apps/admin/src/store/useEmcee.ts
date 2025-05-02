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
  selectedEmceeIds: string[];
  setSelectedEmceeIds: (ids: string[]) => void;
};

const initialValues: UpdateEmceeFormInput = {
  _id: '',
  first_name: '',
  last_name: '',
  alias: '',
  image: '',
  short_description: '',
  long_description: '',
  accolades: [],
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
      });
    },
    selectedEmceeIds: [],
    setSelectedEmceeIds: (selectedEmceeIds: string[]) => set({ selectedEmceeIds }),
  };
});
