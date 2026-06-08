import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import { notifications } from '@mantine/notifications';
import {
  BATTLE_VERSES_HISTORY_LIMIT,
  cloneBattleVersesHistorySnapshot,
  formatBattleVersesHistoryLabel,
  type BattleVersesHistoryLabel,
  type BattleVersesHistorySnapshot,
} from '@/pages/Verses/lib/battle-verses-history';
import { DoublyLinkedHistoryList } from '@/pages/Verses/lib/doubly-linked-history';

type BattleVersesEditorHistoryContextValue = {
  registerSnapshotGetter: (getter: () => BattleVersesHistorySnapshot) => () => void;
  registerSnapshotApplier: (
    applier: (snapshot: BattleVersesHistorySnapshot) => void,
  ) => () => void;
  resetHistory: (snapshot: BattleVersesHistorySnapshot) => void;
  commitHistory: (label: BattleVersesHistoryLabel) => void;
  commitDebouncedHistory: (label: BattleVersesHistoryLabel) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

const BattleVersesEditorHistoryContext =
  createContext<BattleVersesEditorHistoryContextValue | null>(null);

const LINE_EDIT_DEBOUNCE_MS = 500;
const HISTORY_TOAST_ID = 'battle-verses-history';

function showHistoryToast(kind: 'undo' | 'redo', label: string | undefined) {
  const action = formatBattleVersesHistoryLabel(label);
  if (!action) {
    return;
  }

  notifications.show({
    id: HISTORY_TOAST_ID,
    message: kind === 'undo' ? `Undid: ${action}` : `Redid: ${action}`,
    color: 'gray',
    autoClose: 1800,
    withCloseButton: false,
    withBorder: true,
    position: 'bottom-right',
  });
}

export function BattleVersesEditorHistoryProvider({ children }: { children: ReactNode }) {
  const historyRef = useRef(
    new DoublyLinkedHistoryList<BattleVersesHistorySnapshot>(BATTLE_VERSES_HISTORY_LIMIT),
  );
  const getSnapshotRef = useRef<(() => BattleVersesHistorySnapshot) | null>(null);
  const applySnapshotRef = useRef<
    ((snapshot: BattleVersesHistorySnapshot) => void) | null
  >(null);
  const isApplyingHistoryRef = useRef(false);
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [historyVersion, syncHistoryState] = useReducer((count: number) => count + 1, 0);

  const registerSnapshotGetter = useCallback(
    (getter: () => BattleVersesHistorySnapshot) => {
      getSnapshotRef.current = getter;
      return () => {
        if (getSnapshotRef.current === getter) {
          getSnapshotRef.current = null;
        }
      };
    },
    [],
  );

  const registerSnapshotApplier = useCallback(
    (applier: (snapshot: BattleVersesHistorySnapshot) => void) => {
      applySnapshotRef.current = applier;
      return () => {
        if (applySnapshotRef.current === applier) {
          applySnapshotRef.current = null;
        }
      };
    },
    [],
  );

  const readSnapshot = useCallback(() => {
    const getter = getSnapshotRef.current;
    if (!getter) {
      throw new Error('Battle verses history snapshot getter is not registered.');
    }

    return cloneBattleVersesHistorySnapshot(getter());
  }, []);

  const resetHistory = useCallback(
    (snapshot: BattleVersesHistorySnapshot) => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }

      historyRef.current.reset(cloneBattleVersesHistorySnapshot(snapshot), 'initial');
      syncHistoryState();
    },
    [syncHistoryState],
  );

  const commitHistory = useCallback(
    (label: BattleVersesHistoryLabel) => {
      if (isApplyingHistoryRef.current || !getSnapshotRef.current) {
        return;
      }

      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }

      historyRef.current.push(readSnapshot(), label);
      syncHistoryState();
    },
    [readSnapshot, syncHistoryState],
  );

  const commitDebouncedHistory = useCallback(
    (label: BattleVersesHistoryLabel) => {
      if (isApplyingHistoryRef.current || !getSnapshotRef.current) {
        return;
      }

      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      debounceTimeoutRef.current = setTimeout(() => {
        debounceTimeoutRef.current = null;
        if (isApplyingHistoryRef.current || !getSnapshotRef.current) {
          return;
        }

        historyRef.current.push(readSnapshot(), label);
        syncHistoryState();
      }, LINE_EDIT_DEBOUNCE_MS);
    },
    [readSnapshot, syncHistoryState],
  );

  const undo = useCallback(() => {
    const applier = applySnapshotRef.current;
    const undoneLabel = historyRef.current.getCurrentLabel();
    const snapshot = historyRef.current.undo();

    if (!snapshot || !applier) {
      return;
    }

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }

    isApplyingHistoryRef.current = true;
    applier(cloneBattleVersesHistorySnapshot(snapshot));
    isApplyingHistoryRef.current = false;
    syncHistoryState();
    showHistoryToast('undo', undoneLabel);
  }, [syncHistoryState]);

  const redo = useCallback(() => {
    const applier = applySnapshotRef.current;
    const redoneLabel = historyRef.current.peekNextLabel();
    const snapshot = historyRef.current.redo();

    if (!snapshot || !applier) {
      return;
    }

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }

    isApplyingHistoryRef.current = true;
    applier(cloneBattleVersesHistorySnapshot(snapshot));
    isApplyingHistoryRef.current = false;
    syncHistoryState();
    showHistoryToast('redo', redoneLabel);
  }, [syncHistoryState]);

  const value = useMemo(
    () => ({
      registerSnapshotGetter,
      registerSnapshotApplier,
      resetHistory,
      commitHistory,
      commitDebouncedHistory,
      undo,
      redo,
      canUndo: historyRef.current.canUndo(),
      canRedo: historyRef.current.canRedo(),
    }),
    [
      commitDebouncedHistory,
      commitHistory,
      historyVersion,
      redo,
      registerSnapshotApplier,
      registerSnapshotGetter,
      resetHistory,
      undo,
    ],
  );

  return (
    <BattleVersesEditorHistoryContext.Provider value={value}>
      {children}
    </BattleVersesEditorHistoryContext.Provider>
  );
}

export function useBattleVersesEditorHistory() {
  const context = useContext(BattleVersesEditorHistoryContext);

  if (!context) {
    throw new Error(
      'useBattleVersesEditorHistory must be used within BattleVersesEditorHistoryProvider',
    );
  }

  return context;
}

export function useOptionalBattleVersesEditorHistory() {
  return useContext(BattleVersesEditorHistoryContext);
}
