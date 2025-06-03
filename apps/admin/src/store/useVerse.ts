import { create } from 'zustand';

export type UpdateVerseFormInput = {
  _id: string;
  verse: string;
};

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
