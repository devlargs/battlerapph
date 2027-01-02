import { beforeEach, describe, expect, it, vi } from 'vitest';
import { modals } from '@mantine/modals';
import type { Battle } from '@/api/battles';
import { useJudging } from '@/pages/Verses/store/useJudging';
import { act, fireEvent, render, screen, waitFor } from '@/test-utils';
import { confirmDelete } from '@/utils/confirmDelete';
import { BattlesTable } from './BattlesTable';

const updateFlags = vi.hoisted(() => vi.fn());
const listed = vi.hoisted(() => ({ battle: {} as unknown }));

vi.mock('@mantine/modals', () => ({ modals: { openConfirmModal: vi.fn() } }));
vi.mock('@/utils/confirmDelete', () => ({ confirmDelete: vi.fn() }));
vi.mock('@/components/BattleLive/BattleLive', () => ({ BattleEditorsBadge: () => null }));
vi.mock('./SetFeaturedBattleModal', () => ({
  SetFeaturedBattleModal: ({ opened, battleName }: { opened: boolean; battleName?: string }) =>
    opened ? <p>Feature {battleName}</p> : null,
}));
vi.mock('@/pages/Verses/components/GenerateVerseButton', () => ({
  GenerateVerseButton: () => null,
}));
vi.mock('@/api/battles', () => ({
  useBattlesQuery: () => ({
    data: { items: [listed.battle], pageInfo: { totalPages: 1, totalCount: 1 } },
    isLoading: false,
  }),
  useDeleteBattle: () => ({ mutateAsync: vi.fn() }),
  useUpdateBattleFlags: () => ({ mutateAsync: updateFlags }),
}));

const show = (overrides: Partial<Battle> = {}) => {
  listed.battle = {
    id: 'btl_1',
    name: 'Loonie vs Abra',
    type: 'ONE_VS_ONE',
    status: 'IN_PROGRESS',
    promo: false,
    isComplete: false,
    verseIsComplete: false,
    youtubeId: null,
    youtubeVideoUrls: [],
    youtubeViews: 0,
    emcees: [],
    winners: [],
    judging: [],
    event: { id: 'evt_1', name: 'Ahon 5', date: null, league: { id: 'lg_1', name: 'FlipTop' } },
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-02T00:00:00Z',
    createdBy: { email: 'maker@example.com' },
    updatedBy: { email: 'editor@example.com' },
    ...overrides,
  };
  render(<BattlesTable />);
};

const openMore = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'More actions for Loonie vs Abra' }));
  await screen.findByRole('menuitem', { name: 'Delete', hidden: true });
};
const items = () =>
  screen.getAllByRole('menuitem', { hidden: true }).map(({ textContent }) => textContent);
const choose = (name: string) =>
  fireEvent.click(screen.getByRole('menuitem', { name, hidden: true }));

describe('Battle row actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useJudging.setState({ battle: null });
  });

  it('offers everything on a battle in progress', async () => {
    show();
    expect(screen.getByRole('button', { name: 'Edit verses' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Update' })).toBeInTheDocument();
    await openMore();
    expect(items()).toEqual(['Judging', 'Publish', 'Mark verses complete', 'Feature', 'Delete']);
  });

  it('leaves out judging and publishing on an Empty promo battle', async () => {
    show({ status: 'EMPTY', promo: true });
    await openMore();
    expect(items()).toEqual(['Mark verses complete', 'Feature', 'Delete']);
  });

  it.each([
    [{ status: 'IN_PROGRESS' }, 'Publish', { status: 'PUBLISHED' }],
    [{ status: 'PUBLISHED' }, 'Unpublish', { status: 'IN_PROGRESS' }],
    [{ verseIsComplete: false }, 'Mark verses complete', { verseIsComplete: true }],
    [{ verseIsComplete: true }, 'Mark verses incomplete', { verseIsComplete: false }],
  ] as [Partial<Battle>, string, object][])(
    'saves only once confirmed: %o %s',
    async (battle, action, input) => {
      show(battle);
      await openMore();
      choose(action);
      expect(modals.openConfirmModal).toHaveBeenCalledTimes(1);
      expect(updateFlags).not.toHaveBeenCalled();

      await act(async () => vi.mocked(modals.openConfirmModal).mock.calls[0][0].onConfirm?.());
      expect(updateFlags).toHaveBeenCalledWith({ id: 'btl_1', input });
    }
  );

  it('opens judging, the feature window and the delete confirmation', async () => {
    show();
    await openMore();
    choose('Judging');
    expect(useJudging.getState().battle?.id).toBe('btl_1');
    await openMore();
    choose('Feature');
    expect(screen.getByText('Feature Loonie vs Abra')).toBeInTheDocument();
    await openMore();
    choose('Delete');
    expect(confirmDelete).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Battle', id: 'btl_1' })
    );
  });

  it('closes the menu with Escape and returns to More', async () => {
    show();
    const more = screen.getByRole('button', { name: 'More actions for Loonie vs Abra' });
    more.focus();
    await openMore();
    fireEvent.keyDown(screen.getByRole('menu', { hidden: true }), { key: 'Escape' });
    await waitFor(() => expect(more).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(more).toHaveFocus());
  });
});

describe('Battle row columns', () => {
  const cellWith = (text: string) => screen.getByText(text).closest('td');

  it('combines related facts in one cell', () => {
    show({ promo: true, verseIsComplete: true });
    expect(cellWith('Ahon 5')).toBe(cellWith('FlipTop'));
    expect(cellWith('Promo')).toHaveTextContent('1v1');
    expect(cellWith('In Progress')).toBe(cellWith('Complete'));
    expect(cellWith('editor@example.com')).toHaveTextContent('Dec 02, 2026');
    expect(screen.getAllByRole('columnheader')).toHaveLength(12);
  });

  it('marks neither promo nor complete verses when they are not', () => {
    show();
    expect(screen.queryByText('Promo')).not.toBeInTheDocument();
    expect(screen.queryByText('Complete')).not.toBeInTheDocument();
  });
});
