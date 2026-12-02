import { create } from 'zustand';
import type { Feedback, FeedbackSortBy } from '@/api/feedbacks';
import type { FeedbackStatus } from '@/types/database';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type { FeedbackSortBy };

type UseFeedbackStoreProps = CommonPaginationStoreProps & {
  sortBy?: FeedbackSortBy;
  setSortBy: (value?: FeedbackSortBy) => void;
  pageFilter?: string;
  setPageFilter: (value?: string) => void;
  userFilter?: string;
  setUserFilter: (value?: string) => void;
  statusFilter?: FeedbackStatus;
  setStatusFilter: (value?: FeedbackStatus) => void;
  openModal: boolean;
  setOpenModal: (openModal: boolean) => void;
  selectedFeedback: Feedback | null;
  setSelectedFeedback: (feedback: Feedback | null) => void;
  resetFeedbackStore: () => void;
};

export const useFeedback = create<UseFeedbackStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    searchValue: '',
    setSearchValue: (searchValue: string) => set({ searchValue }),
    limit: 10,
    setLimit: (limit: number) => set({ limit }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortOrder: 'desc',
    setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
    sortBy: 'createdAt',
    setSortBy: (sortBy?: FeedbackSortBy) => set({ sortBy }),
    pageFilter: undefined,
    setPageFilter: (pageFilter?: string) => set({ pageFilter }),
    userFilter: undefined,
    setUserFilter: (userFilter?: string) => set({ userFilter }),
    statusFilter: 'pending',
    setStatusFilter: (statusFilter?: FeedbackStatus) => set({ statusFilter }),
    openModal: false,
    setOpenModal: (openModal: boolean) => set({ openModal }),
    selectedFeedback: null,
    setSelectedFeedback: (feedback: Feedback | null) => set({ selectedFeedback: feedback }),
    resetFeedbackStore: () => {
      set({
        searchValue: '',
        page: 1,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        pageFilter: undefined,
        userFilter: undefined,
        statusFilter: 'pending',
        openModal: false,
        selectedFeedback: null,
      });
    },
  };
});
