import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { create } from 'zustand';

export type ContactSortBy = 'createdAt' | 'firstName' | 'lastName' | 'emailAddress';

type UseContactStoreProps = CommonPaginationStoreProps & {
    sortBy?: ContactSortBy;
    setSortBy: (value?: ContactSortBy) => void;
    archivedFilter?: boolean;
    setArchivedFilter: (value?: boolean) => void;
    openModal: boolean;
    setOpenModal: (openModal: boolean) => void;
    selectedContact: any;
    setSelectedContact: (contact: any) => void;
    resetContactStore: () => void;
};

export const useContact = create<UseContactStoreProps>((set) => {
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
        setSortBy: (sortBy?: ContactSortBy) => set({ sortBy }),
        archivedFilter: false,
        setArchivedFilter: (archivedFilter?: boolean) => set({ archivedFilter }),
        openModal: false,
        setOpenModal: (openModal: boolean) => set({ openModal }),
        selectedContact: null,
        setSelectedContact: (contact: any) => set({ selectedContact: contact }),
        resetContactStore: () => {
            set({
                searchValue: '',
                page: 1,
                sortBy: undefined,
                sortOrder: undefined,
                archivedFilter: false,
                openModal: false,
                selectedContact: null,
            });
        },
    };
});
