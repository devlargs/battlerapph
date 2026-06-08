import { UpdateLeagueInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { create } from 'zustand';

export type UpdateLeagueFormInput = UpdateLeagueInput & { _id: string };
export type LeagueSortBy = 'createdAt' | 'name';

type UseLeagueStoreProps = CommonPaginationStoreProps & {
    updateLeagueFormValues: UpdateLeagueFormInput;
    setUpdateLeagueFormValues: (values: UpdateLeagueFormInput) => void;
    resetLeagueStore: () => void;
    sortBy?: LeagueSortBy;
    setSortBy: (value?: LeagueSortBy) => void;
    isCompleteFilter?: boolean;
    setIsCompleteFilter: (value?: boolean) => void;
};

const values = {
    _id: '',
    name: '',
    about: '',
    facebook: '',
    twitter: '',
    instagram: '',
    website: '',
    imageSource: '',
    founder: [],
    isComplete: false,
};

export const useLeague = create<UseLeagueStoreProps>((set) => {
    return {
        openDrawer: false,
        setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
        drawerType: 'create',
        setDrawerType: (type: DrawerType) => set({ drawerType: type }),
        updateLeagueFormValues: values,
        setUpdateLeagueFormValues: (values: UpdateLeagueFormInput) => {
            set({ updateLeagueFormValues: values });
        },
        resetLeagueStore: () => {
            set({
                openDrawer: false,
                drawerType: 'create',
                updateLeagueFormValues: values,
                searchValue: '',
            });
        },
        searchValue: '',
        setSearchValue: (searchValue: string) => set({ searchValue }),
        limit: 10,
        setLimit: (limit: number) => set({ limit }),
        page: 1,
        setPage: (page: number) => set({ page }),
        sortOrder: undefined,
        setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
        sortBy: undefined,
        setSortBy: (sortBy?: LeagueSortBy) => set({ sortBy }),
        isCompleteFilter: undefined,
        setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
    };
});
