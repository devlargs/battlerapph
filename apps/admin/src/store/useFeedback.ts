import { FeedbackStatus } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { create } from 'zustand';

export type FeedbackSortBy = 'createdAt' | 'page' | 'content' | 'status';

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
    selectedFeedback: any;
    setSelectedFeedback: (feedback: any) => void;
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
        sortOrder: undefined,
        setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
        sortBy: undefined,
        setSortBy: (sortBy?: FeedbackSortBy) => set({ sortBy }),
        pageFilter: undefined,
        setPageFilter: (pageFilter?: string) => set({ pageFilter }),
        userFilter: undefined,
        setUserFilter: (userFilter?: string) => set({ userFilter }),
        statusFilter: FeedbackStatus.Pending,
        setStatusFilter: (statusFilter?: FeedbackStatus) => set({ statusFilter }),
        openModal: false,
        setOpenModal: (openModal: boolean) => set({ openModal }),
        selectedFeedback: null,
        setSelectedFeedback: (feedback: any) => set({ selectedFeedback: feedback }),
        resetFeedbackStore: () => {
            set({
                searchValue: '',
                page: 1,
                sortBy: undefined,
                sortOrder: undefined,
                pageFilter: undefined,
                userFilter: undefined,
                statusFilter: FeedbackStatus.Pending,
                openModal: false,
                selectedFeedback: null,
            });
        },
    };
});
