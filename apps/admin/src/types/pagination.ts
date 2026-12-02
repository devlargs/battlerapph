export type DrawerType = 'create' | 'update';

export type CommonPaginationStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  limit: number;
  setLimit: (value: number) => void;
  page: number;
  setPage: (page: number) => void;
  sortOrder?: 'asc' | 'desc';
  setSortOrder: (value?: 'asc' | 'desc') => void;
};
