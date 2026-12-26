import { Events } from '.';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEventsQuery } from '@/api/events';
import { fireEvent, render, screen } from '@/test-utils';
import { useEvent } from './store/useEvent';

vi.mock('./components/EventFormDrawer', () => ({ EventFormDrawer: () => null }));
vi.mock('./components/EventBattlesModal', () => ({ EventBattlesModal: () => null }));
vi.mock('@/api/events', () => ({
  useEventsQuery: vi.fn(),
  useDeleteEvent: () => ({ mutateAsync: vi.fn() }),
}));

const lastParams = () => vi.mocked(useEventsQuery).mock.lastCall![0];

describe('Events advanced filters', () => {
  beforeEach(async () => {
    useEvent.setState(useEvent.getInitialState(), true);
    vi.mocked(useEventsQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useEventsQuery>);
    render(<Events />);
    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
    await screen.findByLabelText(/^No main events yet/);
  });

  it('lists events with no main event, from page 1', () => {
    expect(lastParams()).toMatchObject({ noMainEvent: undefined });
    useEvent.getState().setPage(3);
    fireEvent.click(screen.getByLabelText(/^No main events yet/));
    expect(lastParams()).toMatchObject({ noMainEvent: true, page: 1 });
    expect(screen.getByText('No events match your filters.')).toBeInTheDocument();
  });

  it('turns off with Clear Filters', () => {
    fireEvent.click(screen.getByLabelText(/^No main events yet/));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams()).toMatchObject({ noMainEvent: undefined });
    expect(screen.getByLabelText(/^No main events yet/)).not.toBeChecked();
  });
});
