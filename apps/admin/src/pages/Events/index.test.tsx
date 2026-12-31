import { Events } from '.';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEventsQuery } from '@/api/events';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { fireEvent, render, screen } from '@/test-utils';
import { useEvent } from './store/useEvent';

vi.mock('./components/EventFormDrawer', () => ({ EventFormDrawer: () => null }));
vi.mock('./components/EventBattlesModal', () => ({ EventBattlesModal: () => null }));
vi.mock('@/api/events', () => ({
  useEventsQuery: vi.fn(),
  useDeleteEvent: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock('./components/AddEventsModal', () => ({
  AddEventsModal: ({ opened }: { opened: boolean }) => (opened ? <p>Adding multiple</p> : null),
}));
vi.mock('@/pages/Auth/store/useLogin', () => ({ useCurrentUserRole: vi.fn() }));
vi.mock('@/pages/Battles/components/AddBattlesModal', () => ({
  AddBattlesModal: ({ opened, eventId }: { opened: boolean; eventId: string }) =>
    opened ? <p>Adding battles to {eventId}</p> : null,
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

  it('lists events by how many battles have a video, from page 1', async () => {
    useEvent.getState().setPage(3);
    fireEvent.click(screen.getByRole('textbox', { name: 'Battle videos', hidden: true }));
    fireEvent.click(await screen.findByRole('option', { name: 'No videos yet', hidden: true }));
    fireEvent.click(screen.getByRole('option', { name: 'Some videos missing', hidden: true }));
    expect(lastParams()).toMatchObject({ videoStatuses: ['NONE', 'SOME'], page: 1 });
    expect(screen.getByText('No events match your filters.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters', hidden: true }));
    expect(lastParams()).toMatchObject({ videoStatuses: undefined });
  });
});

describe('Events table', () => {
  it('shows the number of battles and how many have a video', () => {
    useEvent.setState(useEvent.getInitialState(), true);
    vi.mocked(useEventsQuery).mockReturnValue({
      data: {
        items: [
          { id: 'evt_1', name: 'Ahon', battleCount: 10, videoCount: 3 },
          { id: 'evt_2', name: 'Hudyat', battleCount: 0, videoCount: 0 },
        ],
        pageInfo: { totalPages: 1, totalCount: 2 },
      },
      isLoading: false,
    } as unknown as ReturnType<typeof useEventsQuery>);
    render(<Events />);
    expect(screen.getByRole('cell', { name: '10' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '3/10' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '0/0' })).toBeInTheDocument();
  });
});

describe('Add multiple', () => {
  beforeEach(() => {
    vi.mocked(useEventsQuery).mockReturnValue({} as ReturnType<typeof useEventsQuery>);
  });

  it('opens for superadmins', () => {
    vi.mocked(useCurrentUserRole).mockReturnValue('superadmin');
    render(<Events />);
    fireEvent.click(screen.getByRole('button', { name: 'Add multiple' }));
    expect(screen.getByText('Adding multiple')).toBeInTheDocument();
  });

  it('is not offered to other admins', () => {
    vi.mocked(useCurrentUserRole).mockReturnValue('admin');
    render(<Events />);
    expect(screen.queryByRole('button', { name: 'Add multiple' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Add/ })).toBeInTheDocument();
  });
});

describe('Add battles row action', () => {
  const renderRows = () => {
    useEvent.setState(useEvent.getInitialState(), true);
    vi.mocked(useEventsQuery).mockReturnValue({
      data: {
        items: [
          { id: 'evt_1', name: 'Ahon', battleCount: 10, videoCount: 3 },
          { id: 'evt_2', name: 'Hudyat', battleCount: 0, videoCount: 0 },
        ],
        pageInfo: { totalPages: 1, totalCount: 2 },
      },
      isLoading: false,
    } as unknown as ReturnType<typeof useEventsQuery>);
    render(<Events />);
  };

  it('opens Add multiple battles with the row event picked, for superadmins', () => {
    vi.mocked(useCurrentUserRole).mockReturnValue('superadmin');
    renderRows();
    const buttons = screen.getAllByRole('button', { name: 'Add battles' });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]);
    expect(screen.getByText('Adding battles to evt_2')).toBeInTheDocument();
  });

  it('is hidden from other admins', () => {
    vi.mocked(useCurrentUserRole).mockReturnValue('admin');
    renderRows();
    expect(screen.queryByRole('button', { name: 'Add battles' })).not.toBeInTheDocument();
  });
});
