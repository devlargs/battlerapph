import { create } from 'zustand';
import { UpdateEventInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateEventFormInput = UpdateEventInput & { _id: string };

type UseEventStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  updateEventFormValues: UpdateEventFormInput;
  setUpdateEventFormValues: (values: UpdateEventFormInput) => void;
  resetEventStore: () => void;
};

const initialValues: UpdateEventFormInput = {
  _id: '',
  name: '',
  date: '',
  league: '',
  location: '',
  updatedBy: '',
  image_source: '',
};

export const useEvent = create<UseEventStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (drawerType: DrawerType) => set({ drawerType }),
    updateEventFormValues: { ...initialValues },
    setUpdateEventFormValues: (values: UpdateEventFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;
      set({ updateEventFormValues: newValues });
    },
    resetEventStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateEventFormValues: { ...initialValues },
      });
    },
  };
});
