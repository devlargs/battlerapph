import { UpdateEmceeInput } from '@/graphql/generated/types';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { SelectOptionProps } from '@/types/select';
import { create } from 'zustand';

export type UpdateEmceeFormInput = UpdateEmceeInput & { _id: string };
export type EmceeSortBy = 'createdAt' | 'alias' | 'firstName' | 'lastName';

type UseEmceeStoreProps = CommonPaginationStoreProps & {
    updateEmceeFormValues: UpdateEmceeFormInput;
    setUpdateEmceeFormValues: (values: UpdateEmceeFormInput) => void;
    resetEmceeStore: () => void;
    sortBy?: EmceeSortBy;
    setSortBy: (value?: EmceeSortBy) => void;
    isCompleteFilter?: boolean;
    setIsCompleteFilter: (value?: boolean) => void;
    selectedEmcees: SelectOptionProps[];
    setSelectedEmcees: (emcees: SelectOptionProps[]) => void;
};

const initialValues: UpdateEmceeFormInput = {
    _id: '',
    firstName: '',
    lastName: '',
    alias: '',
    image: '',
    shortDescription: '',
    longDescription: '',
    accolades: [],
    imageSource: '',
    isComplete: false,
};

export const useEmcee = create<UseEmceeStoreProps>((set) => {
    return {
        openDrawer: false,
        setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
        drawerType: 'create',
        setDrawerType: (type: DrawerType) => set({ drawerType: type }),
        updateEmceeFormValues: initialValues,
        setUpdateEmceeFormValues: (values: UpdateEmceeFormInput) => {
            const newValues = { ...values };
            delete newValues?.updatedBy;

            set({ updateEmceeFormValues: values });
        },
        resetEmceeStore: () => {
            set({
                openDrawer: false,
                drawerType: 'create',
                updateEmceeFormValues: initialValues,
                searchValue: '',
                selectedEmcees: [],
            });
        },
        selectedEmceeIds: [],
        selectedEmcees: [],
        setSelectedEmcees: (emcees: SelectOptionProps[]) => set({ selectedEmcees: emcees }),
        searchValue: '',
        setSearchValue: (value: string) => set({ searchValue: value }),
        limit: 10,
        setLimit: (limit: number) => set({ limit }),
        page: 1,
        setPage: (page: number) => set({ page }),
        sortBy: undefined,
        setSortBy: (sortBy?: EmceeSortBy) => set({ sortBy }),
        sortOrder: undefined,
        setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
        isCompleteFilter: undefined,
        setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
    };
});
