import { Battles } from '.';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBattlesQuery } from '@/api/battles';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { fireEvent, render, screen } from '@/test-utils';
import { useBattle } from './store/useBattle';

vi.mock('./components/BattleFormDrawer', () => ({ BattleFormDrawer: () => null }));
vi.mock('./components/AddBattlesModal', () => ({
  AddBattlesModal: ({ opened }: { opened: boolean }) =>
    opened ? <p>Add multiple window</p> : null,
}));
vi.mock('@/api/battleLive', () => ({
  useBattleLiveUpdates: vi.fn(),
  useBattlePresence: () => [],
}));
vi.mock('@/api/battles', () => ({
  useBattlesQuery: vi.fn(),
  useDeleteBattle: () => ({ mutateAsync: vi.fn() }),
}));

const lastParams = () => vi.mocked(useBattlesQuery).mock.lastCall![0];

describe('Battles advanced filters', () => {
  beforeEach(async () => {
    useBattle.setState(useBattle.getInitialState(), true);
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(<Battles />);
    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
    await screen.findByLabelText(/^No video yet/);
  });

  it('lists battles with no video, from page 1, together with no winner yet', () => {
    expect(lastParams()).toMatchObject({ noVideo: undefined });
    useBattle.getState().setPage(3);
    fireEvent.click(screen.getByLabelText(/^No video yet/));
    expect(lastParams()).toMatchObject({ noVideo: true, noWinner: undefined, page: 1 });
    fireEvent.click(screen.getByLabelText(/^No winner yet/));
    expect(lastParams()).toMatchObject({ noVideo: true, noWinner: true });
  });

  it('turns off with Clear Filters', () => {
    fireEvent.click(screen.getByLabelText(/^No video yet/));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams()).toMatchObject({ noVideo: undefined });
    expect(screen.getByLabelText(/^No video yet/)).not.toBeChecked();
  });
});

describe('Add multiple button', () => {
  const renderAs = (role: 'admin' | 'superadmin') => {
    useLoginStore.setState({ currentUser: { id: 'u1', name: 'A', email: 'a@b.c', role } });
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(<Battles />);
  };

  it('opens the window for a superadmin', () => {
    renderAs('superadmin');
    fireEvent.click(screen.getByRole('button', { name: 'Add multiple' }));
    expect(screen.getByText('Add multiple window')).toBeInTheDocument();
  });

  it('is not shown to an admin, who still has Add', () => {
    renderAs('admin');
    expect(screen.queryByRole('button', { name: 'Add multiple' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
});
