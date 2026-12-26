import dayjs from 'dayjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@/test-utils';
import { useEvent } from '../store/useEvent';
import { EventFormDrawer } from './EventFormDrawer';

vi.mock('@/api/events', () => ({
  useSaveEvent: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock('@/components/ImageSource', () => ({ default: () => null }));
vi.mock('@/components/@lib/select/LeagueSelect/LeagueSelect', () => ({
  LeagueSelect: () => null,
}));
vi.mock('@/components/@lib/select/LocationSelect/LocationSelect', () => ({
  LocationSelect: () => null,
}));

const openUpdate = (id: string, date: string) =>
  act(() => {
    const store = useEvent.getState();
    store.setOpenDrawer(true);
    store.setDrawerType('update');
    store.setUpdateEventFormValues({
      id,
      name: id,
      date,
      location: 'loc',
      imageSource: '',
      isComplete: true,
    });
  });

const selectedDays = () =>
  [...document.querySelectorAll('table button[data-selected]')].map((day) =>
    day.getAttribute('aria-label')
  );

describe('EventFormDrawer calendar', () => {
  beforeEach(() => {
    useEvent.setState(useEvent.getInitialState(), true);
  });

  it('opens on the month of each event it updates', async () => {
    render(<EventFormDrawer />);
    openUpdate('first', '2011-04-02T04:00:00+00:00');
    expect(await screen.findByText('April 2011')).toBeInTheDocument();
    await waitFor(() => expect(selectedDays()).toEqual(['2 April 2011']));

    act(() => useEvent.getState().resetEventStore());
    openUpdate('second', '2019-08-10T04:00:00+00:00');
    expect(await screen.findByText('August 2019')).toBeInTheDocument();
    await waitFor(() => expect(selectedDays()).toEqual(['10 August 2019']));
  });

  it('opens on the current month for a new event', async () => {
    render(<EventFormDrawer />);
    act(() => useEvent.getState().setOpenDrawer(true));
    expect(await screen.findByText(dayjs().format('MMMM YYYY'))).toBeInTheDocument();
    expect(selectedDays()).toEqual([]);
  });
});
