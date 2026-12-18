import { create } from 'zustand';

export type VerseSortBy = 'createdAt' | 'name' | 'status' | 'updatedAt';

type UseVerseStoreProps = {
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
  verseIsCompleteFilter?: boolean;
  setVerseIsCompleteFilter: (value?: boolean) => void;
};

export const useVerse = create<UseVerseStoreProps>((set) => {
  return {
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
    verseIsCompleteFilter: undefined,
    setVerseIsCompleteFilter: (value?: boolean) => set({ verseIsCompleteFilter: value }),
  };
});
