import { UpdateFounderInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { create } from 'zustand';

export type UpdateFounderFormInput = UpdateFounderInput & { _id: string };
export type FounderSortBy = 'createdAt' | 'alias' | 'firstName' | 'lastName';

type UseFounderStoreProps = CommonPaginationStoreProps & {
    updateFounderFormValues: UpdateFounderFormInput;
    setUpdateFounderFormValues: (values: UpdateFounderFormInput) => void;
    resetFounderStore: () => void;
    sortBy?: FounderSortBy;
    setSortBy: (value?: FounderSortBy) => void;
};

const initialValues: UpdateFounderFormInput = {
    _id: '',
    alias: '',
    firstName: '',
    lastName: '',
    image: '',
    imageSource: '',
    facebook: '',
    instagram: '',
    twitter: '',
    website: '',
};

export const useFounder = create<UseFounderStoreProps>((set) => {
    return {
        openDrawer: false,
        setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
        drawerType: 'create',
        setDrawerType: (type: DrawerType) => set({ drawerType: type }),
        updateFounderFormValues: initialValues,
        setUpdateFounderFormValues: (values: UpdateFounderFormInput) => {
            const newValues = { ...values };
            delete newValues?.updatedBy;

            set({ updateFounderFormValues: values });
        },
        resetFounderStore: () => {
            set({
                openDrawer: false,
                drawerType: 'create',
                updateFounderFormValues: initialValues,
                searchValue: '',
            });
        },
        searchValue: '',
        setSearchValue: (value: string) => set({ searchValue: value }),
        limit: 10,
        setLimit: (limit: number) => set({ limit }),
        page: 1,
        setPage: (page: number) => set({ page }),
        sortBy: undefined,
        setSortBy: (sortBy?: FounderSortBy) => set({ sortBy }),
        sortOrder: undefined,
        setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
    };
});

