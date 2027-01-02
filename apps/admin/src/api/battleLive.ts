import { useEffect, useMemo, useRef } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { useLoginStore, type CurrentUser } from '@/pages/Auth/store/useLogin';
import { queryClient } from '@/utils/queryClient';
import { battleKeys, refreshEditedBattle } from './battles';
import type { Paginated } from './client';

/**
 * Live battle changes and editing presence between admins (Battles page
 * and verse editor). The database broadcasts `battle_changed` on the private Realtime
 * topic `admin:battles` for every battle change an admin makes (see the
 * `battle_live_updates` migration); only admins may join the topic.
 */
export const BATTLES_TOPIC = 'admin:battles';

export interface BattleChange {
  id: string;
  op: 'insert' | 'update' | 'delete';
  versesChanged: boolean;
  byId: string;
  byName: string | null;
  /** When this client received it (ms). */
  at: number;
}

export interface BattleEditor {
  userId: string;
  name: string;
  battleId: string | null;
}

interface BattleLiveState {
  /** The latest change by another admin, per battle id. */
  changes: Record<string, BattleChange>;
  /** Everyone on the channel, this admin included. */
  editors: BattleEditor[];
  /** The battle this tab has open in the drawer or an editor. */
  openBattleId: string | null;
  recordChange: (change: BattleChange) => void;
  setEditors: (editors: BattleEditor[]) => void;
  setOpenBattleId: (battleId: string | null) => void;
}

export const useBattleLiveStore = create<BattleLiveState>((set) => ({
  changes: {},
  editors: [],
  openBattleId: null,
  recordChange: (change) =>
    set((state) => ({ changes: { ...state.changes, [change.id]: change } })),
  setEditors: (editors) => set({ editors }),
  setOpenBattleId: (openBattleId) => set({ openBattleId }),
}));

const isListShowing = (battleId: string) =>
  queryClient
    .getQueryCache()
    .findAll({ queryKey: [...battleKeys.all, 'list'] })
    .some((query) =>
      (query.state.data as Paginated<{ id: string }> | undefined)?.items.some(
        (item) => item.id === battleId
      )
    );

/**
 * Applies another admin's change to the cache: an edit refreshes that one
 * battle where a cached list shows it (lists that do not are marked stale);
 * a create or delete reloads the lists. Own changes are ignored.
 */
export async function handleBattleChange(
  payload: Omit<BattleChange, 'at'>,
  selfId: string | undefined
): Promise<void> {
  if (!payload?.id || payload.byId === selfId) {
    return;
  }
  useBattleLiveStore.getState().recordChange({ ...payload, at: Date.now() });
  if (payload.op === 'update') {
    if (isListShowing(payload.id)) {
      await refreshEditedBattle(payload.id);
    } else {
      await queryClient.invalidateQueries({ queryKey: battleKeys.all, refetchType: 'none' });
    }
    return;
  }
  await queryClient.invalidateQueries({ queryKey: battleKeys.all });
}

/** Flattens Realtime presence state (key → metas) into one entry per tab. */
export function toEditors(state: Record<string, BattleEditor[]>): BattleEditor[] {
  return Object.values(state)
    .flat()
    .map(({ userId, name, battleId }) => ({ userId, name, battleId: battleId ?? null }));
}

let channel: RealtimeChannel | null = null;
let members = 0;
let stopTracking: (() => void) | null = null;
const pendingUpdates = new Map<string, ReturnType<typeof setTimeout>>();

/** One save can touch the row more than once (parts, flags); handle the last one. */
const scheduleChange = (payload: Omit<BattleChange, 'at'>, selfId: string) => {
  clearTimeout(pendingUpdates.get(payload.id));
  pendingUpdates.set(
    payload.id,
    setTimeout(() => {
      pendingUpdates.delete(payload.id);
      void handleBattleChange(payload, selfId);
    }, 300)
  );
};

function join(user: CurrentUser) {
  members += 1;
  if (channel) {
    return;
  }
  const joined = supabase.channel(BATTLES_TOPIC, {
    config: { private: true, presence: { key: user.id } },
  });
  channel = joined;
  const track = () =>
    joined.track({
      userId: user.id,
      name: user.name,
      battleId: useBattleLiveStore.getState().openBattleId,
    } satisfies BattleEditor);

  joined
    .on('broadcast', { event: 'battle_changed' }, ({ payload }) =>
      scheduleChange(payload as Omit<BattleChange, 'at'>, user.id)
    )
    .on('presence', { event: 'sync' }, () =>
      useBattleLiveStore
        .getState()
        .setEditors(
          toEditors(joined.presenceState<BattleEditor>() as Record<string, BattleEditor[]>)
        )
    );

  void supabase.realtime.setAuth().then(() =>
    joined.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        void track();
      }
    })
  );
  stopTracking = useBattleLiveStore.subscribe((state, previous) => {
    if (state.openBattleId !== previous.openBattleId) {
      void track();
    }
  });
}

function leave() {
  members -= 1;
  if (members > 0 || !channel) {
    return;
  }
  stopTracking?.();
  stopTracking = null;
  void supabase.removeChannel(channel);
  channel = null;
  useBattleLiveStore.getState().setEditors([]);
}

/** Joins the live battle channel while the calling page is mounted. */
export function useBattleLiveUpdates() {
  const user = useLoginStore((state) => state.currentUser);
  const userRef = useRef(user);
  userRef.current = user;
  const userId = user?.id;
  useEffect(() => {
    if (!userId || !userRef.current) {
      return;
    }
    join(userRef.current);
    return leave;
  }, [userId]);
}

/** Announces that this tab has `battleId` open (null when nothing is). */
export function useBattlePresence(battleId: string | null) {
  useEffect(() => {
    const { setOpenBattleId } = useBattleLiveStore.getState();
    setOpenBattleId(battleId);
    return () => {
      if (useBattleLiveStore.getState().openBattleId === battleId) {
        setOpenBattleId(null);
      }
    };
  }, [battleId]);
}

/** Other admins (not this one) who have `battleId` open, one entry per admin. */
export function selectOtherEditors(
  editors: BattleEditor[],
  battleId: string,
  selfId: string | undefined
): BattleEditor[] {
  const seen = new Set<string>();
  return editors.filter((editor) => {
    if (editor.battleId !== battleId || editor.userId === selfId || seen.has(editor.userId)) {
      return false;
    }
    seen.add(editor.userId);
    return true;
  });
}

export function useOtherEditors(battleId: string): BattleEditor[] {
  const editors = useBattleLiveStore((state) => state.editors);
  const selfId = useLoginStore((state) => state.currentUser?.id);
  return useMemo(() => selectOtherEditors(editors, battleId, selfId), [editors, battleId, selfId]);
}

/** The latest change another admin made to `battleId` since `since` (ms), if any. */
export function useBattleChangeSince(battleId: string, since: number): BattleChange | null {
  const change = useBattleLiveStore((state) => state.changes[battleId]);
  return change && change.at >= since ? change : null;
}
