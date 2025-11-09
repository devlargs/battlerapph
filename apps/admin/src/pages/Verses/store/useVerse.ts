import { create } from 'zustand';

export type UpdateVerseFormInput = {
  _id: string;
  verse: string;
  slug: string | null;
};

export type VerseSortBy = 'createdAt' | 'name' | 'status';

type UseVerseStoreProps = {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
  updateVerseFormValues: UpdateVerseFormInput;
  setUpdateVerseFormValues: (values: UpdateVerseFormInput) => void;
  resetVerseStore: () => void;

  limit: number;
  setLimit: (value: number) => void;
  page: number;
  setPage: (page: number) => void;
  sortOrder?: 'asc' | 'desc';
  setSortOrder: (value?: 'asc' | 'desc') => void;
  sortBy?: VerseSortBy;
  setSortBy: (value?: VerseSortBy) => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
};

const initialValues: UpdateVerseFormInput = {
  _id: '',
  verse: '',
  slug: null,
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
    limit: 10,
    setLimit: (value: number) => set({ limit: value }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortOrder: undefined,
    setSortOrder: (value?: 'asc' | 'desc') => set({ sortOrder: value }),
    sortBy: undefined,
    setSortBy: (value?: VerseSortBy) => set({ sortBy: value }),
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
  };
});
