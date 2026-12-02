import { create } from 'zustand';
import type { Contact, ContactSortBy } from '@/api/contacts';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type { ContactSortBy };

type UseContactStoreProps = CommonPaginationStoreProps & {
  sortBy?: ContactSortBy;
  setSortBy: (value?: ContactSortBy) => void;
  archivedFilter?: boolean;
  setArchivedFilter: (value?: boolean) => void;
  openModal: boolean;
  setOpenModal: (openModal: boolean) => void;
  selectedContact: Contact | null;
  setSelectedContact: (contact: Contact | null) => void;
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
    setSelectedContact: (contact: Contact | null) => set({ selectedContact: contact }),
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
