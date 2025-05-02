import { create } from 'zustand';
import { UpdateBattleInput } from '@/graphql/generated/types';

type DrawerType = 'create' | 'update';
export type UpdateBattleFormInput = UpdateBattleInput & { _id: string };

type UseBattleStoreProps = {
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  drawerType: string;
  setDrawerType: (type: DrawerType) => void;
  updateBattleFormValues: UpdateBattleFormInput;
  setUpdateBattleFormValues: (values: UpdateBattleFormInput) => void;
  resetBattleStore: () => void;
};

const initialValues: UpdateBattleFormInput = {
  _id: '',
  emcees: [],
  event: '',
  league: '',
  promo: false,
  winners: [],
  youtubeVideoUrls: [],
};

export const useBattle = create<UseBattleStoreProps>((set) => {
  return {
    openDrawer: false,
    setOpenDrawer: (openDrawer: boolean) => set({ openDrawer }),
    drawerType: 'create',
    setDrawerType: (type: DrawerType) => set({ drawerType: type }),
    updateBattleFormValues: initialValues,
    setUpdateBattleFormValues: (values: UpdateBattleFormInput) => {
      const newValues = { ...values };
      delete newValues?.updatedBy;

      set({ updateBattleFormValues: values });
    },
    resetBattleStore: () => {
      set({
        openDrawer: false,
        drawerType: 'create',
        updateBattleFormValues: initialValues,
      });
    },
  };
});
