import { describe, expect, it } from 'vitest';
import type { StoreApi, UseBoundStore } from 'zustand';
import { useBattle } from './Battles/store/useBattle';
import { useContact } from './Contacts/store/useContact';
import { useEmcee } from './Emcees/store/useEmcee';
import { useEvent } from './Events/store/useEvent';
import { useFeedback } from './Feedbacks/store/useFeedback';
import { useFounder } from './Founders/store/useFounder';
import { useLeague } from './Leagues/store/useLeague';
import { useLocation } from './Locations/store/useLocation';
import { useMultiSound } from './MultiSounds/store/useMultiSound';
import { useReppin } from './Reppin/store/useReppin';
import { useTechnique } from './Techniques/store/useTechnique';
import { useTournament } from './Tournaments/store/useTournament';
import { useUser } from './Users/store/useUser';

type AnyStore = UseBoundStore<StoreApi<Record<string, unknown>>>;

interface Case {
  name: string;
  store: AnyStore;
  reset: string;
  listState: Record<string, unknown>;
  openState: Record<string, unknown>;
  closedState: Record<string, unknown>;
}

const listState = { searchValue: 'loonie', page: 3, limit: 25, sortOrder: 'asc' };
const drawerOpen = { openDrawer: true, drawerType: 'update' };
const drawerClosed = { openDrawer: false, drawerType: 'create' };

const drawerCase = (name: string, store: unknown, reset: string, extra = {}): Case => ({
  name,
  store: store as AnyStore,
  reset,
  listState: { ...listState, sortBy: 'name', ...extra },
  openState: drawerOpen,
  closedState: drawerClosed,
});

const cases: Case[] = [
  drawerCase('battles', useBattle, 'resetBattleStore', {
    isCompleteFilter: false,
    noWinnerFilter: true,
    videoFilter: 'NO_VIDEO',
    statusFilter: ['EMPTY'],
    verseIsCompleteFilter: false,
  }),
  drawerCase('emcees', useEmcee, 'resetEmceeStore', {
    isCompleteFilter: true,
    noPictureFilter: true,
    noNameFilter: true,
    noSocialsFilter: true,
  }),
  drawerCase('events', useEvent, 'resetEventStore', {
    isCompleteFilter: true,
    noMainEventFilter: true,
  }),
  drawerCase('founders', useFounder, 'resetFounderStore'),
  drawerCase('leagues', useLeague, 'resetLeagueStore', { isCompleteFilter: true }),
  drawerCase('locations', useLocation, 'resetLocationStore', { isCompleteFilter: true }),
  drawerCase('multi sounds', useMultiSound, 'resetMultiSoundStore'),
  drawerCase('reppin', useReppin, 'resetReppinStore'),
  drawerCase('techniques', useTechnique, 'resetTechniqueStore'),
  drawerCase('tournaments', useTournament, 'resetTournamentStore'),
  drawerCase('users', useUser, 'resetUserStore'),
  {
    name: 'contacts',
    store: useContact as unknown as AnyStore,
    reset: 'resetContactStore',
    listState: { ...listState, sortBy: 'name', archivedFilter: true },
    openState: { openModal: true, selectedContact: { id: 'c1' } },
    closedState: { openModal: false, selectedContact: null },
  },
  {
    name: 'feedbacks',
    store: useFeedback as unknown as AnyStore,
    reset: 'resetFeedbackStore',
    listState: {
      ...listState,
      sortBy: 'page',
      pageFilter: 'emcee',
      userFilter: 'u1',
      statusFilter: 'approved',
    },
    openState: { openModal: true, selectedFeedback: { id: 'f1' } },
    closedState: { openModal: false, selectedFeedback: null },
  },
];

describe('closing a list page drawer or modal', () => {
  it.each(cases)(
    '$name keeps search, page, sort and filters',
    ({ store, reset, listState, openState, closedState }) => {
      store.setState({ ...listState, ...openState });

      (store.getState()[reset] as () => void)();

      const state = store.getState();
      expect(state).toMatchObject(listState);
      expect(state).toMatchObject(closedState);
    }
  );
});
