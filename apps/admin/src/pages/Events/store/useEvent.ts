import { create } from 'zustand';
import type { EventSortBy } from '@/api/events';
import type { EventVideoStatus } from '@/types/database';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type { EventSortBy };
export type UpdateEventFormInput = {
  id: string;
  name: string;
  date: string;
  league: string;
  location: string;
  imageSource: string;
  image?: string | null;
  isComplete: boolean;
  note: string;
  youtubePlaylistUrl: string;
};

type UseEventStoreProps = CommonPaginationStoreProps & {
  updateEventFormValues: UpdateEventFormInput;
  setUpdateEventFormValues: (values: UpdateEventFormInput) => void;
  resetEventStore: () => void;
  sortBy?: EventSortBy;
  setSortBy: (value?: EventSortBy) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
  noMainEventFilter: boolean;
  setNoMainEventFilter: (value: boolean) => void;
  videoStatusFilter: EventVideoStatus[];
  setVideoStatusFilter: (value: EventVideoStatus[]) => void;
};

const initialValues: UpdateEventFormInput = {
  id: '',
  name: '',
  date: '',
  league: '',
  location: '',
  imageSource: '',
  isComplete: false,
  note: '',
  youtubePlaylistUrl: '',
};

export const useEvent = create<UseEventStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (drawerType: DrawerType) => set({ drawerType }),
    updateEventFormValues: { ...initialValues },
    setUpdateEventFormValues: (values: UpdateEventFormInput) => {
      set({ updateEventFormValues: { ...values } });
    },
    resetEventStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateEventFormValues: { ...initialValues },
      });
    },
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    sortBy: undefined,
    setSortBy: (sortBy?: EventSortBy) => set({ sortBy }),
    limit: 10,
    setLimit: (limit: number) => set({ limit }),
    page: 1,
    setPage: (page: number) => set({ page }),
    sortOrder: 'asc',
    setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
    isCompleteFilter: undefined,
    setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
    noMainEventFilter: false,
    setNoMainEventFilter: (noMainEventFilter: boolean) => set({ noMainEventFilter }),
    videoStatusFilter: [],
    setVideoStatusFilter: (videoStatusFilter: EventVideoStatus[]) => set({ videoStatusFilter }),
  };
});
