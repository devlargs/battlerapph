import { Verses } from '.';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { useBattlesQuery } from '@/api/battles';
import { queryClient } from '@/utils/queryClient';
import { useVerse } from './store/useVerse';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/api/battleLive', () => ({ useBattleLiveUpdates: vi.fn() }));
vi.mock('@/components/BattleLive/BattleLive', () => ({ BattleEditorsBadge: () => null }));
vi.mock('./components/JudgingModal', () => ({ JudgingModal: () => null }));
vi.mock('@/api/battles', () => ({
  battleKeys: { all: ['battles'] },
  useBattlesQuery: vi.fn(),
  useUpdateBattleFlags: () => ({ mutateAsync: vi.fn() }),
  fetchJudgeNames: vi.fn(),
}));

const lastParams = () => vi.mocked(useBattlesQuery).mock.lastCall![0];

describe('Verses advanced filters', () => {
  beforeEach(() => {
    useVerse.setState(useVerse.getInitialState(), true);
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <MantineProvider>
            <Verses />
          </MantineProvider>
        </QueryClientProvider>
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
  });

  const pick = async (name: string) => {
    fireEvent.click(await screen.findByRole('textbox', { name: 'Status', hidden: true }));
    fireEvent.click(await screen.findByRole('option', { name, hidden: true }));
  };

  it('lists every status until one is picked', () => {
    expect(lastParams().statuses).toBeUndefined();
  });

  it('combines the picked statuses and returns to page 1', async () => {
    await pick('In Progress');
    expect(lastParams().statuses).toEqual(['IN_PROGRESS']);

    act(() => useVerse.getState().setPage(3));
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
    expect(screen.getByRole('textbox', { name: 'Status', hidden: true })).toBeInTheDocument();
    expect(lastParams().statuses).toEqual(['EMPTY', 'PUBLISHED']);
  });

  it('orders by views with Most Viewed, together with a status', async () => {
    await pick('Empty');
    act(() => useVerse.getState().setPage(3));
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

  it('lists only battles with a video, together with a status', async () => {
    expect(lastParams().hasVideo).toBeUndefined();
    await pick('Empty');
    act(() => useVerse.getState().setPage(3));
    fireEvent.click(screen.getByLabelText(/^Has video/));
    expect(lastParams()).toMatchObject({ statuses: ['EMPTY'], hasVideo: true, page: 1 });
    expect(screen.getByLabelText('2 on')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/^Has video/));
    expect(lastParams()).toMatchObject({ statuses: ['EMPTY'], hasVideo: undefined });
  });

  it('turns Has video off with Clear Filters', async () => {
    fireEvent.click(await screen.findByLabelText(/^Has video/));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams().hasVideo).toBeUndefined();
    expect(screen.getByLabelText(/^Has video/)).not.toBeChecked();
  });

  it('turns Most Viewed off when another sort is picked', async () => {
    fireEvent.click(await screen.findByLabelText(/^Most Viewed/));
    act(() => useVerse.getState().setSortBy('name'));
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

describe('Verses order', () => {
  const clearButton = () => screen.queryByRole('button', { name: 'Clear Filters' });

  beforeEach(() => {
    useVerse.setState(useVerse.getInitialState(), true);
    vi.mocked(useBattlesQuery).mockReturnValue({
      data: {
        items: [
          {
            id: 'btl_1',
            name: 'Loonie vs Abra',
            status: 'EMPTY',
            youtubeViews: 1234567,
            judging: [],
            emcees: [],
          },
        ],
        pageInfo: { totalPages: 0, totalCount: 1 },
      },
      isLoading: false,
    } as unknown as ReturnType<typeof useBattlesQuery>);
    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <MantineProvider>
            <Verses />
          </MantineProvider>
        </QueryClientProvider>
      </MemoryRouter>
    );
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
    act(() => useVerse.getState().setSearchValue('loonie'));
    expect(lastParams()).toMatchObject({
      search: 'loonie',
      sortBy: 'updatedAt',
      sortOrder: 'desc',
    });
  });

  it('returns to the order with Clear Filters', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Battle' }));
    expect(lastParams()).toMatchObject({ sortBy: 'name', sortOrder: 'asc' });

    fireEvent.click(clearButton()!);
    expect(lastParams()).toMatchObject({ sortBy: 'updatedAt', sortOrder: 'desc' });
    expect(clearButton()).toBeNull();
  });
});
