import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBattleLiveStore } from '@/api/battleLive';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { act, fireEvent, render, screen } from '@/test-utils';
import { BattleEditorsBadge, BattleLiveNotice } from './BattleLive';

describe('BattleLive', () => {
  beforeEach(() => {
    useLoginStore.setState({
      currentUser: { id: 'me', name: 'Me', email: 'me@example.com', role: 'admin' },
    });
    useBattleLiveStore.setState({ changes: {}, editors: [], openBattleId: null });
  });

  it('shows nothing when no one else is on the battle', () => {
    render(<BattleLiveNotice battleId="btl_1" verses />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('names the other admins editing the battle, in the notice and on the row', () => {
    useBattleLiveStore.setState({
      editors: [
        { userId: 'me', name: 'Me', battleId: 'btl_1' },
        { userId: 'a', name: 'Abra', battleId: 'btl_1' },
      ],
    });
    render(
      <>
        <BattleLiveNotice battleId="btl_1" />
        <BattleEditorsBadge battleId="btl_1" />
      </>
    );
    expect(screen.getByText('Abra is also editing this battle.')).toBeInTheDocument();
    expect(screen.getByText('Abra editing')).toBeInTheDocument();
  });

  it('asks to reload when another admin saves the verses after the editor opened', () => {
    const onReload = vi.fn();
    render(<BattleLiveNotice battleId="btl_1" verses onReload={onReload} />);
    act(() => {
      useBattleLiveStore.getState().recordChange({
        id: 'btl_1',
        op: 'update',
        versesChanged: true,
        byId: 'a',
        byName: 'Abra',
        at: Date.now() + 1,
      });
    });
    expect(screen.getByText(/Abra saved the verses of this battle/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(onReload).toHaveBeenCalled();
  });

  it('ignores changes from before the battle was opened', () => {
    useBattleLiveStore.getState().recordChange({
      id: 'btl_1',
      op: 'update',
      versesChanged: false,
      byId: 'a',
      byName: 'Abra',
      at: 1,
    });
    render(<BattleLiveNotice battleId="btl_1" />);
    expect(screen.queryByText(/updated this battle/)).not.toBeInTheDocument();
  });
});
