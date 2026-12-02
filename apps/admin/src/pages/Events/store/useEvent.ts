import { UpdateEventInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { create } from 'zustand';

export type EventSortBy = 'name' | 'date' | 'location' | 'league';
export type UpdateEventFormInput = UpdateEventInput & { _id: string };

type UseEventStoreProps = CommonPaginationStoreProps & {
    updateEventFormValues: UpdateEventFormInput;
    setUpdateEventFormValues: (values: UpdateEventFormInput) => void;
    resetEventStore: () => void;
    sortBy?: EventSortBy;
    setSortBy: (value?: EventSortBy) => void;
    isCompleteFilter?: boolean;
    setIsCompleteFilter: (value?: boolean) => void;
};

const initialValues: UpdateEventFormInput = {
    _id: '',
    name: '',
    date: '',
    location: '',
    updatedBy: '',
    imageSource: '',
    isComplete: false,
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
                searchValue: '',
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
    };
});
