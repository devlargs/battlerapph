import { Emcees } from '.';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEmceesQuery } from '@/api/emcees';
import { fireEvent, render, screen } from '@/test-utils';
import { useEmcee } from './store/useEmcee';

vi.mock('./components/EmceeFormDrawer', () => ({ EmceeFormDrawer: () => null }));
vi.mock('@/api/emcees', () => ({
  useEmceesQuery: vi.fn(),
  useDeleteEmcee: () => ({ mutateAsync: vi.fn() }),
}));

const lastParams = () => vi.mocked(useEmceesQuery).mock.lastCall![0];

describe('Emcees advanced filters', () => {
  beforeEach(() => {
    useEmcee.setState(useEmcee.getInitialState(), true);
    vi.mocked(useEmceesQuery).mockReturnValue({
      data: { items: [], pageInfo: { totalPages: 0, totalCount: 0 } },
      isLoading: false,
    } as unknown as ReturnType<typeof useEmceesQuery>);
    render(<Emcees />);
    fireEvent.click(screen.getByRole('button', { name: /advanced filters/i }));
  });

  it('combines No First/Last Name and No Socials and returns to page 1', async () => {
    fireEvent.click(await screen.findByLabelText(/^No First\/Last Name/));
    expect(lastParams()).toMatchObject({ noName: true, noSocials: undefined });

    useEmcee.getState().setPage(3);
    fireEvent.click(screen.getByLabelText(/^No Socials/));
    expect(lastParams()).toMatchObject({ noName: true, noSocials: true, page: 1 });
    expect(screen.getByLabelText('2 on')).toBeInTheDocument();
  });

  it('orders by views from page 1 and takes over from Most battles', async () => {
    fireEvent.click(await screen.findByLabelText(/^Most battles/));
    expect(lastParams()).toMatchObject({ sortBy: 'battleCount', sortOrder: 'desc' });

    useEmcee.getState().setPage(3);
    fireEvent.click(screen.getByLabelText(/^Most viewed/));
    expect(lastParams()).toMatchObject({ sortBy: 'totalViews', sortOrder: 'desc', page: 1 });
    expect(screen.getByLabelText(/^Most battles/)).not.toBeChecked();

    fireEvent.click(screen.getByLabelText(/^Most viewed/));
    expect(lastParams()).toMatchObject({ sortBy: undefined, sortOrder: undefined });
  });

  it('orders by accolades from page 1 and takes over from Most battles', async () => {
    fireEvent.click(await screen.findByLabelText(/^Most battles/));
    useEmcee.getState().setPage(3);
    fireEvent.click(screen.getByLabelText(/^Most accolades/));
    expect(lastParams()).toMatchObject({ sortBy: 'accolades', sortOrder: 'desc', page: 1 });
    expect(screen.getByLabelText(/^Most battles/)).not.toBeChecked();
  });

  it('turns every filter off with Clear Filters', async () => {
    fireEvent.click(await screen.findByLabelText(/^No First\/Last Name/));
    fireEvent.click(screen.getByLabelText(/^No Socials/));
    fireEvent.click(screen.getByLabelText(/^Most viewed/));
    // The header's first icon-only button is Clear Filters; it only shows while a filter is on.
    const clear = screen
      .getAllByRole('button', { hidden: true })
      .find((button) => button.textContent === '' && button.querySelector('svg'))!;
    fireEvent.click(clear);
    expect(lastParams()).toMatchObject({
      noName: undefined,
      noSocials: undefined,
      sortBy: undefined,
    });
    expect(screen.getByLabelText(/^No Socials/)).not.toBeChecked();
  });
});
