import { Battles } from '.';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBattlesQuery } from '@/api/battles';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { act, fireEvent, render, screen } from '@/test-utils';
import { useBattle } from './store/useBattle';

vi.mock('./components/BattleFormDrawer', () => ({ BattleFormDrawer: () => null }));
vi.mock('./components/AddBattlesModal', () => ({
  AddBattlesModal: ({ opened }: { opened: boolean }) =>
    opened ? <p>Add multiple window</p> : null,
}));
vi.mock('@/pages/Verses/components/JudgingModal', () => ({ JudgingModal: () => null }));
vi.mock('@/pages/Verses/components/GenerateVerseButton', () => ({
  GenerateVerseButton: () => null,
}));
vi.mock('./components/SetFeaturedBattleModal', () => ({ SetFeaturedBattleModal: () => null }));
vi.mock('@/api/battleLive', () => ({
  useBattleLiveUpdates: vi.fn(),
  useBattlePresence: () => [],
  useOtherEditors: () => [],
}));
vi.mock('@/api/battles', () => ({
  useBattlesQuery: vi.fn(),
  useDeleteBattle: () => ({ mutateAsync: vi.fn() }),
  useUpdateBattleFlags: () => ({ mutateAsync: vi.fn() }),
}));

const lastParams = () => vi.mocked(useBattlesQuery).mock.lastCall![0];

const pickIn = async (dropdown: string, option: string) => {
  fireEvent.click(await screen.findByRole('textbox', { name: dropdown, hidden: true }));
  fireEvent.click(await screen.findByRole('option', { name: option, hidden: true }));
};

describe('Battles advanced filters', () => {
  beforeEach(async () => {
    useBattle.setState(useBattle.getInitialState(), true);
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(<Battles />);
    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
    await screen.findByLabelText(/^No winner yet/);
  });

  it('lists battles with no video, from page 1, together with no winner yet', async () => {
    expect(lastParams()).toMatchObject({ noVideo: undefined });
    act(() => useBattle.getState().setPage(3));
    await pickIn('Video', 'No video yet');
    expect(lastParams()).toMatchObject({ noVideo: true, noWinner: undefined, page: 1 });
    fireEvent.click(screen.getByLabelText(/^No winner yet/));
    expect(lastParams()).toMatchObject({ noVideo: true, noWinner: true });
  });

  it('turns off with Clear Filters', async () => {
    await pickIn('Video', 'No video yet');
    fireEvent.click(screen.getByLabelText(/^No winner yet/));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams()).toMatchObject({ noVideo: undefined, noWinner: undefined });
    expect(screen.getByLabelText(/^No winner yet/)).not.toBeChecked();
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

describe('Verse filters on the Battles page', () => {
  beforeEach(() => {
    useBattle.setState(useBattle.getInitialState(), true);
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(<Battles />);
    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
  });

  const pick = (option: string) => pickIn('Verse status', option);

  it('lists every status until one is picked', () => {
    expect(lastParams().statuses).toBeUndefined();
  });

  it('combines the picked statuses and returns to page 1', async () => {
    await pick('In Progress');
    expect(lastParams().statuses).toEqual(['IN_PROGRESS']);

    act(() => useBattle.getState().setPage(3));
    await pick('Empty');
    expect(lastParams()).toMatchObject({ statuses: ['EMPTY', 'IN_PROGRESS'], page: 1 });
    expect(screen.getByLabelText('1 on')).toBeInTheDocument();

    await pick('In Progress');
    expect(lastParams().statuses).toEqual(['EMPTY']);
  });

  it('keeps the panel open while picking', async () => {
    await pick('Empty');
    const option = screen.getByRole('option', { name: 'Published', hidden: true });
    fireEvent.mouseDown(option);
    fireEvent.click(option);
    expect(screen.getByRole('textbox', { name: 'Verse status', hidden: true })).toBeInTheDocument();
    expect(lastParams().statuses).toEqual(['EMPTY', 'PUBLISHED']);
  });

  it('orders by views with Most Viewed, together with a status', async () => {
    await pick('Empty');
    act(() => useBattle.getState().setPage(3));
    fireEvent.click(screen.getByLabelText(/^Most Viewed/));
    expect(lastParams()).toMatchObject({
      statuses: ['EMPTY'],
      sortBy: 'youtubeViews',
      sortOrder: 'desc',
      page: 1,
    });
    expect(screen.getByLabelText('2 on')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/^Most Viewed/));
    expect(lastParams()).toMatchObject({ sortBy: 'updatedAt', sortOrder: 'desc' });
  });

  it('filters by video with one dropdown, together with a status', async () => {
    expect(lastParams()).toMatchObject({ hasVideo: undefined, noVideo: undefined });
    await pick('Empty');
    act(() => useBattle.getState().setPage(3));
    await pickIn('Video', 'Has video');
    expect(lastParams()).toMatchObject({ statuses: ['EMPTY'], hasVideo: true, page: 1 });
    expect(screen.getByLabelText('2 on')).toBeInTheDocument();

    await pickIn('Video', 'No video yet');
    expect(lastParams()).toMatchObject({ hasVideo: undefined, noVideo: true });
    expect(screen.getByLabelText('2 on')).toBeInTheDocument();

    await pickIn('Video', 'No video yet');
    expect(lastParams()).toMatchObject({ hasVideo: undefined, noVideo: undefined });
  });

  it('tells complete verses from complete battles', async () => {
    fireEvent.click(screen.getByRole('radio', { name: 'Complete' }));
    expect(lastParams()).toMatchObject({ isComplete: true, verseIsComplete: undefined });
    act(() => useBattle.getState().setPage(3));
    await pickIn('Verses', 'Incomplete');
    expect(lastParams()).toMatchObject({ isComplete: true, verseIsComplete: false, page: 1 });

    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams()).toMatchObject({ isComplete: undefined, verseIsComplete: undefined });
  });

  it('turns Most Viewed off when another sort is picked', async () => {
    fireEvent.click(await screen.findByLabelText(/^Most Viewed/));
    act(() => useBattle.getState().setSortBy('name'));
    expect(screen.getByLabelText(/^Most Viewed/)).not.toBeChecked();
  });

  it('resets the panel with Clear Filters', async () => {
    await pick('Published');
    fireEvent.click(screen.getByLabelText(/^Most Viewed/));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams()).toMatchObject({ statuses: undefined, sortBy: 'updatedAt' });
    expect(screen.getByLabelText(/^Most Viewed/)).not.toBeChecked();
    expect(screen.queryByLabelText(/^\d+ on$/)).toBeNull();
  });
});

describe('Battles order', () => {
  const clearButton = () => screen.queryByRole('button', { name: 'Clear Filters' });

  beforeEach(() => {
    useBattle.setState(useBattle.getInitialState(), true);
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: {
        items: [
          {
            id: 'btl_1',
            name: 'Loonie vs Abra',
            status: 'EMPTY',
            youtubeViews: 1234567,
            youtubeVideoUrls: [],
            type: 'ONE_VS_ONE',
            event: null,
            winners: [],
            judging: [],
            emcees: [],
          },
        ],
        pageInfo: { totalPages: 0, totalCount: 1 },
      },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(<Battles />);
  });

  it('shows the views and lists the most recently updated first', () => {
    expect(screen.getByRole('cell', { name: '1.2m' })).toBeInTheDocument();
    expect(lastParams()).toMatchObject({ sortBy: 'updatedAt', sortOrder: 'desc' });
    expect(clearButton()).toBeNull();
  });

  it('shows the exact views on hover', async () => {
    fireEvent.mouseEnter(screen.getByText('1.2m'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('1,234,567');
  });

  it('keeps the order while searching', () => {
    act(() => useBattle.getState().setSearchValue('loonie'));
    expect(lastParams()).toMatchObject({
      search: 'loonie',
      sortBy: 'updatedAt',
      sortOrder: 'desc',
    });
  });

  it('returns to the order with Clear Filters', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(lastParams()).toMatchObject({ sortBy: 'name', sortOrder: 'asc' });

    fireEvent.click(clearButton()!);
    expect(lastParams()).toMatchObject({ sortBy: 'updatedAt', sortOrder: 'desc' });
    expect(clearButton()).toBeNull();
  });
});
