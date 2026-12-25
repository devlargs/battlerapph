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

describe('Verses status filter', () => {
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

  it('lists every status until a switch is on', () => {
    expect(lastParams().statuses).toBeUndefined();
  });

  it('combines the switches that are on and returns to page 1', async () => {
    fireEvent.click(await screen.findByLabelText(/^In Progress/));
    expect(lastParams().statuses).toEqual(['IN_PROGRESS']);

    useVerse.getState().setPage(3);
    fireEvent.click(screen.getByLabelText(/^Empty/));
    expect(lastParams()).toMatchObject({ statuses: ['EMPTY', 'IN_PROGRESS'], page: 1 });
    expect(screen.getByLabelText('2 on')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/^In Progress/));
    expect(lastParams().statuses).toEqual(['EMPTY']);
  });

  it('turns the switches off with Clear Filters', async () => {
    fireEvent.click(await screen.findByLabelText(/^Published/));
    // The header's first icon-only button is Clear Filters; it only shows while a filter is on.
    const clear = screen
      .getAllByRole('button', { hidden: true })
      .find((button) => button.textContent === '' && button.querySelector('svg'))!;
    fireEvent.click(clear);
    expect(lastParams().statuses).toBeUndefined();
    expect(screen.getByLabelText(/^Published/)).not.toBeChecked();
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

  it('shows the views and lists the most viewed first', () => {
    expect(screen.getByRole('cell', { name: '1.2m' })).toBeInTheDocument();
    expect(lastParams()).toMatchObject({ sortBy: 'youtubeViews', sortOrder: 'desc' });
    expect(clearButton()).toBeNull();
  });

  it('keeps the order while searching', () => {
    act(() => useVerse.getState().setSearchValue('loonie'));
    expect(lastParams()).toMatchObject({
      search: 'loonie',
      sortBy: 'youtubeViews',
      sortOrder: 'desc',
    });
  });

  it('returns to the order with Clear Filters', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Battle' }));
    expect(lastParams()).toMatchObject({ sortBy: 'name', sortOrder: 'asc' });

    fireEvent.click(clearButton()!);
    expect(lastParams()).toMatchObject({ sortBy: 'youtubeViews', sortOrder: 'desc' });
    expect(clearButton()).toBeNull();
  });
});
