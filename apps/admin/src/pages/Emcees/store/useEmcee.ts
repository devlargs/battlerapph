import { create } from 'zustand';
import type { Emcee, EmceeSortBy } from '@/api/emcees';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';
import { SelectOptionProps } from '@/types/select';

export type { EmceeSortBy };
export type UpdateEmceeFormInput = Omit<Emcee, 'slug' | 'createdAt'>;

type UseEmceeStoreProps = CommonPaginationStoreProps & {
  updateEmceeFormValues: UpdateEmceeFormInput;
  setUpdateEmceeFormValues: (values: UpdateEmceeFormInput) => void;
  resetEmceeStore: () => void;
  sortBy?: EmceeSortBy;
  setSortBy: (value?: EmceeSortBy) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
  noPictureFilter: boolean;
  setNoPictureFilter: (value: boolean) => void;
  noNameFilter: boolean;
  setNoNameFilter: (value: boolean) => void;
  noSocialsFilter: boolean;
  setNoSocialsFilter: (value: boolean) => void;
  selectedEmcees: SelectOptionProps[];
  setSelectedEmcees: (emcees: SelectOptionProps[]) => void;
};

const initialValues: UpdateEmceeFormInput = {
  id: '',
  firstName: '',
  lastName: '',
  alias: '',
  image: '',
  shortDescription: '',
  longDescription: '',
  accolades: [],
  otherAliases: [],
  hometown: [],
  facebook: '',
  instagram: '',
  twitter: '',
  youtube: '',
  spotify: '',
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
      set({ updateEmceeFormValues: values });
    },
    resetEmceeStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateEmceeFormValues: initialValues,
        selectedEmcees: [],
      });
    },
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
    noPictureFilter: false,
    setNoPictureFilter: (noPictureFilter: boolean) => set({ noPictureFilter }),
    noNameFilter: false,
    setNoNameFilter: (noNameFilter: boolean) => set({ noNameFilter }),
    noSocialsFilter: false,
    setNoSocialsFilter: (noSocialsFilter: boolean) => set({ noSocialsFilter }),
  };
});
