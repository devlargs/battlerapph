import { create } from 'zustand';
import { UpdateVerseInput } from '@/graphql/generated/types';

export type UpdateVerseFormInput = UpdateVerseInput & { _id: string };

type UseVerseStoreProps = {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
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
    openModal: false,
    setOpenModal: (open: boolean) => set({ openModal: open }),
    updateVerseFormValues: initialValues,
    setUpdateVerseFormValues: (values: UpdateVerseFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;
      set({ updateVerseFormValues: values });
    },
    resetVerseStore: () => {
      set({
        openModal: false,
        updateVerseFormValues: initialValues,
      });
    },
  };
});
