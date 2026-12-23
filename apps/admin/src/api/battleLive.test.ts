import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryClient } from '@/utils/queryClient';
import {
  handleBattleChange,
  selectOtherEditors,
  toEditors,
  useBattleLiveStore,
} from './battleLive';
import { battleKeys, refreshEditedBattle } from './battles';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('./battles', async () => {
  const actual = await vi.importActual<typeof import('./battles')>('./battles');
  return { ...actual, refreshEditedBattle: vi.fn().mockResolvedValue(undefined) };
});

const change = (overrides = {}) => ({
  id: 'btl_1',
  op: 'update' as const,
  versesChanged: false,
  byId: 'other',
  byName: 'Abra',
  ...overrides,
});

describe('handleBattleChange', () => {
  beforeEach(() => {
    queryClient.clear();
    vi.mocked(refreshEditedBattle).mockClear();
    useBattleLiveStore.setState({ changes: {}, editors: [], openBattleId: null });
  });

  it('ignores the admin own changes', async () => {
    await handleBattleChange(change({ byId: 'me' }), 'me');
    expect(useBattleLiveStore.getState().changes).toEqual({});
    expect(refreshEditedBattle).not.toHaveBeenCalled();
  });

  it('refreshes one battle when a cached list shows it, and records who changed it', async () => {
    queryClient.setQueryData(battleKeys.list({ page: 1 }), {
      items: [{ id: 'btl_1' }],
      pageInfo: {},
    });
    await handleBattleChange(change(), 'me');
    expect(refreshEditedBattle).toHaveBeenCalledWith('btl_1');
    expect(useBattleLiveStore.getState().changes.btl_1).toMatchObject({ byName: 'Abra' });
  });

  it('only marks lists stale when no cached list shows the battle', async () => {
    queryClient.setQueryData(battleKeys.list({ page: 2 }), {
      items: [{ id: 'btl_9' }],
      pageInfo: {},
    });
    await handleBattleChange(change(), 'me');
    expect(refreshEditedBattle).not.toHaveBeenCalled();
    expect(queryClient.getQueryState(battleKeys.list({ page: 2 }))!.isInvalidated).toBe(true);
  });

  it('reloads the lists on a delete', async () => {
    queryClient.setQueryData(battleKeys.list({ page: 1 }), {
      items: [{ id: 'btl_1' }],
      pageInfo: {},
    });
    await handleBattleChange(change({ op: 'delete' }), 'me');
    expect(queryClient.getQueryState(battleKeys.list({ page: 1 }))!.isInvalidated).toBe(true);
  });
});

describe('presence', () => {
  it('flattens presence state and lists each other admin once per battle', () => {
    const editors = toEditors({
      me: [{ userId: 'me', name: 'Me', battleId: 'btl_1' }],
      a: [
        { userId: 'a', name: 'Abra', battleId: 'btl_1' },
        { userId: 'a', name: 'Abra', battleId: 'btl_1' },
      ],
      b: [{ userId: 'b', name: 'Loonie', battleId: null }],
    });
    expect(editors).toHaveLength(4);
    expect(selectOtherEditors(editors, 'btl_1', 'me').map((editor) => editor.name)).toEqual([
      'Abra',
    ]);
    expect(selectOtherEditors(editors, 'btl_2', 'me')).toEqual([]);
  });
});
