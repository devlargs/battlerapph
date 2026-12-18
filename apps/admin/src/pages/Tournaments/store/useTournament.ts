import { create } from 'zustand';
import type { TournamentSortBy } from '@/api/tournaments';
import type { BattleType } from '@/types/database';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type { TournamentSortBy };
export type UpdateTournamentFormInput = {
  id: string;
  name: string;
  league: string;
  type: BattleType;
  size: number;
  imageSource: string;
  image?: string | null;
  isComplete: boolean;
  yearCommenced: number | null;
};

type UseTournamentStoreProps = CommonPaginationStoreProps & {
  updateTournamentFormValues: UpdateTournamentFormInput;
  setUpdateTournamentFormValues: (values: UpdateTournamentFormInput) => void;
  resetTournamentStore: () => void;
  sortBy?: TournamentSortBy;
  setSortBy: (value?: TournamentSortBy) => void;
};

const initialValues: UpdateTournamentFormInput = {
  id: '',
  name: '',
  league: '',
  type: 'ONE_VS_ONE',
  size: 16,
  imageSource: '',
  isComplete: false,
  yearCommenced: null,
};

export const useTournament = create<UseTournamentStoreProps>((set) => ({
  openDrawer: false,
  setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
  drawerType: 'create',
  setDrawerType: (drawerType: DrawerType) => set({ drawerType }),
  updateTournamentFormValues: { ...initialValues },
  setUpdateTournamentFormValues: (values: UpdateTournamentFormInput) =>
    set({ updateTournamentFormValues: { ...values } }),
  resetTournamentStore: () =>
    set({
      openDrawer: false,
      drawerType: 'create',
      updateTournamentFormValues: { ...initialValues },
    }),
  searchValue: '',
  setSearchValue: (value: string) => set({ searchValue: value }),
  sortBy: undefined,
  setSortBy: (sortBy?: TournamentSortBy) => set({ sortBy }),
  limit: 10,
  setLimit: (limit: number) => set({ limit }),
  page: 1,
  setPage: (page: number) => set({ page }),
  sortOrder: 'asc',
  setSortOrder: (sortOrder?: 'asc' | 'desc') => set({ sortOrder }),
}));
