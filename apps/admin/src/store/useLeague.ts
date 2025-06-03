import { create } from 'zustand';
import { UpdateLeagueInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateLeagueFormInput = UpdateLeagueInput & { _id: string };

type UseLeagueStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: DrawerType;
  setDrawerType: (type: DrawerType) => void;
  updateLeagueFormValues: UpdateLeagueFormInput;
  setUpdateLeagueFormValues: (values: UpdateLeagueFormInput) => void;
  resetLeagueStore: () => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
};

const values = {
  _id: '',
  name: '',
  facebook: '',
  twitter: '',
  instagram: '',
  website: '',
  imageSource: '',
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
    setSearchValue: (value: string) => set({ searchValue: value }),
  };
});
