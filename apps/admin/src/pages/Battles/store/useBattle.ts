import { create } from 'zustand';
import type { BattleType } from '@/types/database';
import { CommonPaginationStoreProps, DrawerType } from '@/types/pagination';

export type BattleSortBy = 'createdAt' | 'name' | 'event' | 'date' | 'youtubeViews';

/** The battle being edited, as the form needs it (plus what saving compares against). */
export interface UpdateBattleFormInput {
  id: string;
  name: string;
  type: BattleType;
  /** Event id. */
  event: string;
  /** Emcee ids in battle order. */
  emcees: string[];
  /** Winner emcee ids. */
  winners: string[];
  youtubeVideoUrls: string[];
  promo: boolean;
  isComplete: boolean;
  /** Main battle id when this battle is a later part of it (early split uploads). */
  partOf: string;
  partNumber: number | null;
  isMainEvent: boolean;
  /** Current thumbnail URL, removed from storage when the first video changes. */
  image: string | null;
}

/** What a new battle's form starts with, e.g. from a YouTube upload. */
export interface CreateBattleDefaults {
  name?: string;
  youtubeVideoUrls?: string[];
}

type UseBattleStoreProps = CommonPaginationStoreProps & {
  updateBattleFormValues: UpdateBattleFormInput;
  setUpdateBattleFormValues: (values: UpdateBattleFormInput) => void;
  createDefaults: CreateBattleDefaults;
  openCreate: (defaults: CreateBattleDefaults) => void;
  resetBattleStore: () => void;
  sortBy?: BattleSortBy;
  setSortBy: (value?: BattleSortBy) => void;
  isCompleteFilter?: boolean;
  setIsCompleteFilter: (value?: boolean) => void;
  /** Only non-promo battles with no winner recorded yet. */
  noWinnerFilter: boolean;
  setNoWinnerFilter: (value: boolean) => void;
  /** Only battles with no YouTube video yet. */
  noVideoFilter: boolean;
  setNoVideoFilter: (value: boolean) => void;
};

const initialValues: UpdateBattleFormInput = {
  id: '',
  name: '',
  type: 'ONE_VS_ONE',
  image: null,
  emcees: [],
  event: '',
  promo: false,
  winners: [],
  youtubeVideoUrls: [],
  isComplete: false,
  partOf: '',
  partNumber: null,
  isMainEvent: false,
};

export const useBattle = create<UseBattleStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateBattleFormValues: initialValues,
    setUpdateBattleFormValues: (values: UpdateBattleFormInput) => {
      set({ updateBattleFormValues: values });
    },
    createDefaults: {},
    openCreate: (createDefaults: CreateBattleDefaults) =>
      set({
        openDrawer: true,
        drawerType: 'create',
        updateBattleFormValues: initialValues,
        createDefaults,
      }),
    resetBattleStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateBattleFormValues: initialValues,
        createDefaults: {},
      });
    },
    searchValue: '',
    setSearchValue: (value: string) => set({ searchValue: value }),
    limit: 10,
    setLimit: (value: number) => set({ limit: value }),
    page: 1,
    setPage: (page: number) => set({ page }),
    setSortOrder: (value?: 'asc' | 'desc') => set({ sortOrder: value }),
    sortBy: undefined,
    setSortBy: (sortBy?: BattleSortBy) => set({ sortBy }),
    isCompleteFilter: undefined,
    setIsCompleteFilter: (isCompleteFilter?: boolean) => set({ isCompleteFilter }),
    noWinnerFilter: false,
    setNoWinnerFilter: (noWinnerFilter: boolean) => set({ noWinnerFilter }),
    noVideoFilter: false,
    setNoVideoFilter: (noVideoFilter: boolean) => set({ noVideoFilter }),
  };
});
