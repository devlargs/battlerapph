import { create } from 'zustand';
import { UpdateVerseInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateVerseFormInput = UpdateVerseInput & { _id: string };

type UseVerseStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  updateVerseFormValues: UpdateVerseFormInput;
  setUpdateVerseFormValues: (values: UpdateVerseFormInput) => void;
  resetVerseStore: () => void;
};

const initialValues: UpdateVerseFormInput = {
  _id: '',
  verse: '',
};

export const useVerse = create<UseVerseStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateVerseFormValues: initialValues,
    setUpdateVerseFormValues: (values: UpdateVerseFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;

      set({ updateVerseFormValues: values });
    },
    resetVerseStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateVerseFormValues: initialValues,
      });
    },
  };
});
