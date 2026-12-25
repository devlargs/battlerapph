import { create } from 'zustand';
import type { VerseStatus } from '@/types/database';

const STATUS_ORDER: VerseStatus[] = ['EMPTY', 'IN_PROGRESS', 'PUBLISHED'];

export type VerseSortBy = 'createdAt' | 'name' | 'status' | 'updatedAt' | 'youtubeViews';

/** The page's order until an admin picks another: most viewed first. */
export const DEFAULT_VERSE_SORT = {
  sortBy: 'youtubeViews',
  sortOrder: 'desc',
} as const satisfies { sortBy: VerseSortBy; sortOrder: 'asc' | 'desc' };

type UseVerseStoreProps = {
  limit: number;
  setLimit: (value: number) => void;
  page: number;
  setPage: (page: number) => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (value: 'asc' | 'desc') => void;
  sortBy: VerseSortBy;
  setSortBy: (value: VerseSortBy) => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  verseIsCompleteFilter?: boolean;
  setVerseIsCompleteFilter: (value?: boolean) => void;
  /** Statuses to list, always in the same order so equal selections share a query; empty lists all. */
  statusFilter: VerseStatus[];
  toggleStatusFilter: (status: VerseStatus, on: boolean) => void;
  clearStatusFilter: () => void;
};

export const useVerse = create<UseVerseStoreProps>((set) => {
  return {
    limit: 10,
    setLimit: (value: number) => set({ limit: value }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortOrder: DEFAULT_VERSE_SORT.sortOrder,
    setSortOrder: (value: 'asc' | 'desc') => set({ sortOrder: value }),
    sortBy: DEFAULT_VERSE_SORT.sortBy,
    setSortBy: (value: VerseSortBy) => set({ sortBy: value }),
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    verseIsCompleteFilter: undefined,
    setVerseIsCompleteFilter: (value?: boolean) => set({ verseIsCompleteFilter: value }),
    statusFilter: [],
    toggleStatusFilter: (status: VerseStatus, on: boolean) =>
      set((state) => ({
        statusFilter: STATUS_ORDER.filter((item) =>
          item === status ? on : state.statusFilter.includes(item)
        ),
      })),
    clearStatusFilter: () => set({ statusFilter: [] }),
  };
});
